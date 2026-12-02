import {
  BackSide,
  BufferAttribute,
  CanvasTexture,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
} from "three";

// Offsets from the illustration's centre in CSS px at 1440px; heroScene scales them with the column.
const GLOWS = [
  { rgb: "246,164,128", alpha: 0.2, radius: 400, x: -90, y: 40 },
  { rgb: "248,186,156", alpha: 0.14, radius: 300, x: 60, y: 150 },
  { rgb: "150,212,183", alpha: 0.15, radius: 280, x: 160, y: -60 },
  { rgb: "243,210,140", alpha: 0.12, radius: 240, x: 10, y: 190 },
];
// An eased falloff: alpha at 0, 25, 50, 75 and 100% of the radius.
const FALLOFF = [1, 0.8, 0.48, 0.18, 0];
const SHADOW_FALLOFF = [0.3, 0.22, 0.1, 0.03, 0];

/** Fills the canvas white, then multiplies the glows around (centreX, centreY), with offsets and radii times `scale`. */
export function drawBackdrop(canvas: HTMLCanvasElement, centreX: number, centreY: number, scale: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.globalCompositeOperation = "source-over";
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "multiply";
  for (const glow of GLOWS) {
    const x = centreX + glow.x * scale;
    const y = centreY + glow.y * scale;
    const radius = glow.radius * scale;
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    FALLOFF.forEach((stop, index) => gradient.addColorStop(index / 4, `rgba(${glow.rgb},${glow.alpha * stop})`));
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}

export function createBackdrop() {
  const canvas = document.createElement("canvas");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map: texture });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material);
  const dispose = () => {
    mesh.geometry.dispose();
    material.dispose();
    texture.dispose();
  };
  return { canvas, texture, mesh, dispose };
}

/** A soft elliptical contact shadow: a radial gradient on a plane, no shadow maps. */
export function createShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    SHADOW_FALLOFF.forEach((alpha, index) => gradient.addColorStop(index / 4, `rgba(70,45,35,${alpha})`));
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material);
  const dispose = () => {
    mesh.geometry.dispose();
    material.dispose();
    texture.dispose();
  };
  return { mesh, dispose };
}

/** A small studio for the glass to reflect: a white-to-warm-grey dome with white, peach and mint panels. */
export function createEnvironmentScene() {
  const scene = new Scene();
  const dome = new SphereGeometry(10, 32, 16);
  const top = new Color("#ffffff");
  const bottom = new Color("#d9d1c8");
  const positions = dome.getAttribute("position");
  const colours = new Float32Array(positions.count * 3);
  for (let index = 0; index < positions.count; index++) {
    const colour = bottom.clone().lerp(top, (positions.getY(index) / 10 + 1) / 2);
    colour.toArray(colours, index * 3);
  }
  dome.setAttribute("color", new BufferAttribute(colours, 3));
  scene.add(new Mesh(dome, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));

  const panel = (colour: string, x: number, y: number, z: number, rotationX: number, rotationY: number) => {
    const mesh = new Mesh(new PlaneGeometry(6, 4), new MeshBasicMaterial({ color: colour, side: DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.rotation.set(rotationX, rotationY, 0);
    scene.add(mesh);
  };
  panel("#ffffff", 0, 8, 0, Math.PI / 2, 0);
  panel("#ffffff", 0, 2, 8, 0, Math.PI);
  panel("#ffd6c4", -8, 1, 0, 0, Math.PI / 2);
  panel("#cdeee0", 8, 1, 0, 0, -Math.PI / 2);

  const dispose = () => {
    scene.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.geometry.dispose();
      const materials: unknown[] = Array.isArray(child.material) ? child.material : [child.material];
      for (const material of materials) if (material instanceof MeshBasicMaterial) material.dispose();
    });
  };
  return { scene, dispose };
}
