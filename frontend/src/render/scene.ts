/**
 * The overlay's scene: one full-screen canvas that lets clicks through, on
 * three's WebGPURenderer, always with its WebGL 2 backend. An orthographic
 * camera fits the particle box to the screen.
 */
import {
  type Particles,
  particlesFor,
  screenBox,
} from "@timmo001/particles";
import { OrthographicCamera, Scene, WebGPURenderer } from "three/webgpu";
import type { Effect } from "../effects/define.ts";

export interface OverlayScene {
  /** Draws `effect` from now on, in place of the last one. */
  readonly show: (effect: Effect) => void;
  /** Starts drawing frames and shows the canvas. */
  readonly start: () => void;
  /** Stops drawing frames and hides the canvas, so it costs nothing. */
  readonly stop: () => void;
  readonly dispose: () => void;
}

/** The longest a frame may move the particles, so a slow tab doesn't make them jump. */
const maxStep = 0.1;
/** How long the window rests before the particles are laid out for its new shape. */
const resizeDelay = 200;

/** Returns `undefined`, after logging once, where there is no GPU to draw with. */
export const createScene = async (): Promise<OverlayScene | undefined> => {
  const canvas = document.createElement("canvas");

  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;display:none";
  canvas.setAttribute("aria-hidden", "true");

  const renderer = new WebGPURenderer({
    canvas,
    alpha: true,
    antialias: true,
    // Chromium cuts WebGPU canvases off on some Intel graphics:
    // https://issues.chromium.org/issues/596340725
    forceWebGL: true,
  });

  try {
    await renderer.init();
  } catch (error) {
    console.warn("Overlay effects: no GPU to draw with", error);
    renderer.dispose();
    return undefined;
  }

  document.body.append(canvas);

  const scene = new Scene();
  const camera = new OrthographicCamera();

  camera.position.z = 5;

  let effect: Effect | undefined;
  let particles: Particles | undefined;
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  let last = 0;

  const layOut = () => {
    const box = screenBox(innerWidth, innerHeight);

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.left = -box.width / 2;
    camera.right = box.width / 2;
    camera.top = box.height / 2;
    camera.bottom = -box.height / 2;
    camera.updateProjectionMatrix();

    if (particles !== undefined) {
      scene.remove(particles.sprite);
      particles.dispose();
    }

    particles =
      effect === undefined ? undefined : particlesFor(effect, { box });

    if (particles !== undefined) scene.add(particles.sprite);
  };

  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layOut, resizeDelay);
  };

  const frame = (now: number) => {
    const step = Math.min((now - last) / 1000, maxStep);

    last = now;

    if (particles === undefined) return;

    particles.tick(step);
    void renderer.compute(particles.step);
    renderer.render(scene, camera);
  };

  addEventListener("resize", onResize);

  return {
    show: (next) => {
      effect = next;
      layOut();
    },
    start: () => {
      canvas.style.display = "block";
      last = performance.now();
      void renderer.setAnimationLoop(frame);
    },
    stop: () => {
      void renderer.setAnimationLoop(null);
      canvas.style.display = "none";
    },
    dispose: () => {
      removeEventListener("resize", onResize);
      clearTimeout(resizeTimer);
      void renderer.setAnimationLoop(null);
      particles?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
};
