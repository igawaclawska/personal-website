import {
  CanvasTexture,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  type MeshPhysicalMaterialParameters,
  type Object3D,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
} from "three";

type Legend = "command" | "brace" | "enter";
type Key = { x: number; y: number; width: number; height: number; legend: Legend; peach: boolean };

// Local units: 1 is about 230px on screen at 1440px. Two square keys on top, a wide Enter below and to the right.
const KEYS: Key[] = [
  { x: -0.37, y: 0.4, width: 0.64, height: 0.64, legend: "command", peach: false },
  { x: 0.37, y: 0.4, width: 0.64, height: 0.64, legend: "brace", peach: false },
  { x: 0.17, y: -0.42, width: 1.04, height: 0.64, legend: "enter", peach: true },
];
const BODY_DEPTH = 0.24;
const BODY_BEVEL = 0.06;
const BODY_TOP_Z = BODY_DEPTH / 2 + BODY_BEVEL;
const PRESS_DEPTH = 0.2;
const LEGEND_SIZE = 512;
const LEGEND_INK = "#6F5F50";
const LEGEND_INK_ON_PEACH = "#FFFFFF";

// A rounded rectangle with quadratic corners, centred on the origin.
function roundedRect(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

// The bevel grows the shape outwards, so the shape is inset by it: the outer size stays width × height,
// and the keys keep their gaps. Centred on z.
function slab(width: number, height: number, radius: number, depth: number, bevel: number) {
  const shape = roundedRect(width - 2 * bevel, height - 2 * bevel, Math.max(radius - bevel, 0.001));
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 10,
    steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

const glass = (overrides: MeshPhysicalMaterialParameters) =>
  new MeshPhysicalMaterial({
    color: "#FFFFFF",
    metalness: 0,
    transmission: 1,
    roughness: 0.32,
    thickness: 0.45,
    ior: 1.38,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.1,
    specularIntensity: 0.9,
    attenuationColor: "#FFF4EE",
    attenuationDistance: 2.2,
    ...overrides,
  });

// Inter has no ⌘ or ↵ in the Google Fonts subsets the site loads, so those two are paths in a matching weight.
function drawCommand(context: CanvasRenderingContext2D, centre: number) {
  const inner = 36; // half the inner square
  const loop = 26; // corner loop radius
  context.lineWidth = 24;
  context.beginPath();
  for (const y of [-inner, inner]) {
    context.moveTo(centre - inner - loop, centre + y);
    context.lineTo(centre + inner + loop, centre + y);
  }
  for (const x of [-inner, inner]) {
    context.moveTo(centre + x, centre - inner - loop);
    context.lineTo(centre + x, centre + inner + loop);
  }
  context.stroke();
  // Each loop is three quarters of a circle; the quarter facing the middle is left open.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const cx = centre + sx * (inner + loop);
      const cy = centre + sy * (inner + loop);
      const from = Math.atan2(0, -sx);
      const to = Math.atan2(-sy, 0);
      const clockwiseSweep = (((to - from) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      context.beginPath();
      context.arc(cx, cy, loop, from, to, Math.abs(clockwiseSweep - Math.PI / 2) < 0.01);
      context.stroke();
    }
  }
}

function drawEnter(context: CanvasRenderingContext2D, centre: number) {
  const tipX = centre - 92;
  const barY = centre + 40;
  context.lineWidth = 26;
  context.beginPath();
  context.moveTo(centre + 80, centre - 92);
  context.lineTo(centre + 80, barY);
  context.lineTo(tipX, barY);
  context.moveTo(tipX + 52, barY - 52);
  context.lineTo(tipX, barY);
  context.lineTo(tipX + 52, barY + 52);
  context.stroke();
}

function drawLegend(canvas: HTMLCanvasElement, legend: Legend, colour: string) {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, LEGEND_SIZE, LEGEND_SIZE);
  context.fillStyle = colour;
  context.strokeStyle = colour;
  context.lineCap = "round";
  context.lineJoin = "round";
  const centre = LEGEND_SIZE / 2;
  if (legend === "command") drawCommand(context, centre);
  else if (legend === "enter") drawEnter(context, centre);
  else {
    context.font = '600 275px "Inter", system-ui, sans-serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    // Slightly below centre, so the brace looks centred.
    context.fillText("{", centre, 270);
  }
}

/**
 * Three frosted-glass keycaps. `setPress(index, press)` sinks a key from up (0) to fully down (1).
 * `onRedraw` runs when the legends are redrawn in Inter after it loads.
 */
export function createKeycapsModel(onRedraw: () => void) {
  const cap = glass({ color: "#FBF4EF", attenuationColor: "#E9D3C4", attenuationDistance: 0.7, roughness: 0.34 });
  const capTop = glass({ roughness: 0.5, transmission: 0.7, thickness: 0.1, envMapIntensity: 0.6 });
  const peach = glass({ color: "#FFD6C3", attenuationColor: "#F2A07A", attenuationDistance: 0.85, roughness: 0.36 });
  const peachTop = glass({
    color: "#FFC4A8",
    roughness: 0.5,
    transmission: 0.55,
    thickness: 0.1,
    attenuationColor: "#E8784A",
    attenuationDistance: 0.4,
  });
  const materials: Material[] = [cap, capTop, peach, peachTop];

  const group = new Group();
  group.rotation.set(0.04, -0.3, -0.04);
  const keyboard = new Group();
  keyboard.rotation.x = -0.62; // tilted back, so the tops and front faces both show
  group.add(keyboard);

  const keyIndex = new Map<Object3D, number>();
  const legends: { canvas: HTMLCanvasElement; texture: CanvasTexture; legend: Legend; colour: string }[] = [];
  const keyGroups = KEYS.map((key, index) => {
    const keyGroup = new Group();
    keyGroup.position.set(key.x, key.y, 0);

    const body = new Mesh(slab(key.width, key.height, 0.16, BODY_DEPTH, BODY_BEVEL), key.peach ? peach : cap);
    const top = new Mesh(slab(key.width - 0.14, key.height - 0.14, 0.11, 0.02, 0.03), key.peach ? peachTop : capTop);
    top.position.z = BODY_TOP_Z + 0.012;

    const canvas = document.createElement("canvas");
    canvas.width = LEGEND_SIZE;
    canvas.height = LEGEND_SIZE;
    const colour = key.peach ? LEGEND_INK_ON_PEACH : LEGEND_INK;
    drawLegend(canvas, key.legend, colour);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    legends.push({ canvas, texture, legend: key.legend, colour });
    const legendMaterial = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.92 });
    materials.push(legendMaterial);
    const legend = new Mesh(new PlaneGeometry(0.42, 0.42), legendMaterial);
    legend.position.z = BODY_TOP_Z + 0.062;

    keyGroup.add(body, top, legend);
    keyIndex.set(body, index);
    keyIndex.set(top, index);
    keyboard.add(keyGroup);
    return keyGroup;
  });

  let disposed = false;
  document.fonts
    ?.load('600 40px "Inter"')
    .then(() => {
      if (disposed) return;
      for (const { canvas, texture, legend, colour } of legends) {
        drawLegend(canvas, legend, colour);
        texture.needsUpdate = true;
      }
      onRedraw();
    })
    .catch(() => {
      // Inter failed to load: the legends keep the fallback font.
    });

  const setPress = (index: number, press: number) => {
    keyGroups[index].position.z = -press * PRESS_DEPTH; // along the key's own axis, since the keyboard is tilted
  };

  const dispose = () => {
    disposed = true;
    group.traverse((child) => {
      if (child instanceof Mesh) child.geometry.dispose();
    });
    for (const material of materials) material.dispose();
    for (const { texture } of legends) texture.dispose();
  };

  return { group, keyCount: KEYS.length, hitMeshes: [...keyIndex.keys()], keyIndex, setPress, dispose };
}
