import {
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";
import { createKeycapsModel } from "./keycapsModel";
import { createBackdrop, createEnvironmentScene, createShadow, drawBackdrop } from "./heroBackdrop";

const FOV = 35;
const CAMERA_Z = 10;
const CAMERA_EASE = 0.05;
const CAMERA_RANGE_X = 0.6;
const CAMERA_RANGE_Y = 0.4;
const SPRING_STIFFNESS = 0.16;
const SPRING_DAMPING = 0.72;
const BACKDROP_Z = -3;
const BACKDROP_OVERSIZE = 1.25; // room for the camera to follow the cursor without showing the backdrop's edge
const REFERENCE_STAGE = 448 * 1.4; // 1440px: the column plus 20% bleed on either side
const PX_PER_UNIT = 230; // one local unit on screen at 1440px
const SETTLED = 1e-3; // world units and press fraction; well under a pixel
const HOVER_PRESS = 0.45;
const TAP_MS = 170;
const INTRO_DELAY_MS = 700;
const INTRO_STEP_MS = 170;
const INTRO_PRESS_MS = 150;
const STALL_MS = 100; // a frame gap longer than this pauses the press timeline

type Options = {
  /** Holds the canvas, including the decorative bleed around the column. */
  stage: HTMLElement;
  /** The square grid column; receives the pointer. */
  column: HTMLElement;
  onFirstFrame: () => void;
};

export type HeroScene = { dispose: () => void };

const viewHeightAt = (distance: number) => 2 * distance * Math.tan(MathUtils.degToRad(FOV / 2));

/**
 * Renders the glass keycaps into a canvas in `stage`. Frames run only while the hero is on screen, the tab is
 * visible and something moves: the camera easing after the cursor, or a key springing.
 */
export function createHeroScene({ stage, column, onFirstFrame }: Options): HeroScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  stage.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  scene.add(new HemisphereLight(0xffffff, 0xe0d6cb, 0.85));
  const key = new DirectionalLight(0xffffff, 1.05);
  key.position.set(-3, 5, 7);
  const rim = new DirectionalLight(0xfff1e8, 0.5);
  rim.position.set(4, -2, 3);
  scene.add(key, rim);

  const pmrem = new PMREMGenerator(renderer);
  const studio = createEnvironmentScene();
  const environment = pmrem.fromScene(studio.scene, 0.04);
  scene.environment = environment.texture;
  studio.dispose();

  const backdrop = createBackdrop();
  backdrop.mesh.position.z = BACKDROP_Z;
  scene.add(backdrop.mesh);

  // The anchor scales with the stage, just like the poster; the shadow stays level while the keys tilt.
  const anchor = new Group();
  const shadow = createShadow();
  shadow.mesh.scale.set(520 / PX_PER_UNIT, 140 / PX_PER_UNIT, 1);
  shadow.mesh.position.set(20 / PX_PER_UNIT, -175 / PX_PER_UNIT, -0.6);
  const model = createKeycapsModel(() => invalidate());
  anchor.add(shadow.mesh, model.group);
  scene.add(anchor);

  let needsResize = true;
  const resize = () => {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const worldPerPx = viewHeightAt(CAMERA_Z) / height;
    const pxScale = width / REFERENCE_STAGE;
    anchor.scale.setScalar(PX_PER_UNIT * pxScale * worldPerPx);

    // One texture pixel per CSS pixel at rest, so the glow offsets are screen distances.
    const backdropHeight = viewHeightAt(CAMERA_Z - BACKDROP_Z) * BACKDROP_OVERSIZE;
    backdrop.mesh.scale.set(backdropHeight * camera.aspect, backdropHeight, 1);
    backdrop.canvas.width = Math.round(width * BACKDROP_OVERSIZE);
    backdrop.canvas.height = Math.round(height * BACKDROP_OVERSIZE);
    drawBackdrop(backdrop.canvas, backdrop.canvas.width / 2, backdrop.canvas.height / 2, pxScale);
    backdrop.texture.dispose(); // the canvas changed size, so the GPU texture must be reallocated
    backdrop.texture.needsUpdate = true;
  };

  // Each key springs towards: fully down during a press (a click, a tap or the intro), half down while hovered.
  const keys = Array.from({ length: model.keyCount }, () => ({ press: 0, velocity: 0, pressFrom: 0, pressUntil: 0 }));
  let hovered = -1;
  const pointer = { x: 0, y: 0, overColumn: false, moved: false };
  const cameraTarget = { x: 0, y: 0 };

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const keyAt = (clientX: number, clientY: number) => {
    const rect = stage.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
    raycaster.setFromCamera(ndc, camera);
    const [hit] = raycaster.intersectObjects(model.hitMeshes, false);
    return hit ? (model.keyIndex.get(hit.object) ?? -1) : -1;
  };
  // Only events that reach the column count, so a header or text above the canvas keeps its clicks.
  const inColumn = (target: EventTarget | null) => target instanceof Node && column.contains(target);

  let frame = 0;
  let inView = false;
  let firstFrame = true;
  let lastFrame = 0; // 0 while the loop is stopped

  const tick = (now: number) => {
    frame = 0;
    // Resizing clears the canvas. Do it in the render frame, never between frames where it could flash blank.
    if (needsResize) {
      resize();
      needsResize = false;
    }
    // A long gap, such as shader compiling on a slow machine, would skip presses that fell inside it.
    // Limit the time advance instead, so even a slow renderer can finish the intro.
    const gap = lastFrame ? now - lastFrame : 0;
    if (gap > STALL_MS) {
      for (const state of keys) {
        if (state.pressUntil <= lastFrame) continue;
        state.pressFrom += gap - STALL_MS;
        state.pressUntil += gap - STALL_MS;
      }
    }
    lastFrame = now;
    camera.position.x += (cameraTarget.x - camera.position.x) * CAMERA_EASE;
    camera.position.y += (cameraTarget.y - camera.position.y) * CAMERA_EASE;
    camera.lookAt(0, 0, 0);

    if (pointer.moved) {
      pointer.moved = false;
      hovered = pointer.overColumn ? keyAt(pointer.x, pointer.y) : -1;
    }

    let moving = false;
    keys.forEach((state, index) => {
      const pressed = now >= state.pressFrom && now < state.pressUntil;
      const target = pressed ? 1 : hovered === index ? HOVER_PRESS : 0;
      state.velocity += (target - state.press) * SPRING_STIFFNESS;
      state.velocity *= SPRING_DAMPING;
      state.press += state.velocity;
      if (Math.abs(target - state.press) <= SETTLED && Math.abs(state.velocity) <= SETTLED) {
        state.press = target;
        state.velocity = 0;
      } else moving = true;
      // A press still to come or still held keeps the loop alive, so it can start and end on time.
      if (state.pressUntil > now) moving = true;
      model.setPress(index, state.press);
    });

    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      onFirstFrame();
      // A one-off typing hello, ⌘ → { → ↵, after the poster has faded out.
      keys.forEach((state, index) => {
        state.pressFrom = now + INTRO_DELAY_MS + index * INTRO_STEP_MS;
        state.pressUntil = state.pressFrom + INTRO_PRESS_MS;
      });
      moving = true;
    }

    const cameraSettled =
      Math.abs(cameraTarget.x - camera.position.x) < SETTLED && Math.abs(cameraTarget.y - camera.position.y) < SETTLED;
    if (moving || !cameraSettled) invalidate();
    else lastFrame = 0;
  };

  function invalidate() {
    if (!frame && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    cameraTarget.x = (event.clientX / window.innerWidth - 0.5) * 2 * CAMERA_RANGE_X;
    cameraTarget.y = -(event.clientY / window.innerHeight - 0.5) * 2 * CAMERA_RANGE_Y;
    Object.assign(pointer, { x: event.clientX, y: event.clientY, overColumn: inColumn(event.target), moved: true });
    invalidate();
  };
  // A click or a tap presses the key under it fully, then lets it spring back.
  const onPointerDown = (event: PointerEvent) => {
    if (!inColumn(event.target)) return;
    const index = keyAt(event.clientX, event.clientY);
    if (index < 0) return;
    const now = performance.now();
    keys[index].pressFrom = now;
    keys[index].pressUntil = now + TAP_MS;
    invalidate();
  };
  // The keys are decoration: a click on one stops here.
  const onClick = (event: MouseEvent) => {
    if (inColumn(event.target) && keyAt(event.clientX, event.clientY) >= 0) event.stopPropagation();
  };
  const onVisibilityChange = () => invalidate();

  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) invalidate();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    }
  });
  intersection.observe(stage);
  const resizeObserver = new ResizeObserver(() => {
    needsResize = true;
    invalidate();
  });
  resizeObserver.observe(stage);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  column.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibilityChange);

  const dispose = () => {
    cancelAnimationFrame(frame);
    intersection.disconnect();
    resizeObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    column.removeEventListener("click", onClick);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    model.dispose();
    shadow.dispose();
    backdrop.dispose();
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { dispose };
}
