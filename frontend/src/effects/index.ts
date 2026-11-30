/**
 * Every effect, by the id the integration's select uses. Typed against the
 * ids, so an id without an effect doesn't compile.
 */
import { defineEffect, type Effect, type EffectId } from "./define.ts";

const softDot = (paint: OffscreenCanvasRenderingContext2D, size: number) => {
  const glow = paint.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );

  glow.addColorStop(0, "rgba(255, 255, 255, 1)");
  glow.addColorStop(0.45, "rgba(255, 255, 255, 0.8)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  paint.fillStyle = glow;
  paint.fillRect(0, 0, size, size);
};

export const effects = {
  snow: defineEffect({
    id: "snow",
    count: 260,
    colours: ["#ffffff", "#f3f7ff", "#e8effa"],
    size: [0.014, 0.055],
    speed: 0.15,
    drift: 0.08,
    spin: 0.3,
    twinkle: false,
    // A soft flake with a faint cool rim, so it shows on light pages too
    draw: (paint, size) => {
      const middle = size / 2;

      const flake = paint.createRadialGradient(
        middle,
        middle,
        0,
        middle,
        middle,
        middle,
      );

      flake.addColorStop(0, "rgba(255, 255, 255, 1)");
      flake.addColorStop(0.35, "rgba(252, 253, 255, 0.92)");
      flake.addColorStop(0.62, "rgba(178, 192, 216, 0.5)");
      flake.addColorStop(1, "rgba(196, 208, 226, 0)");
      paint.fillStyle = flake;
      paint.fillRect(0, 0, size, size);
    },
  }),
  leaves: defineEffect({
    id: "leaves",
    count: 90,
    colours: ["#d1495b", "#edae49", "#e07a1f", "#8c4a1c", "#b5651d"],
    size: [0.03, 0.075],
    speed: 0.12,
    drift: 0.22,
    spin: 1.6,
    twinkle: false,
    // A leaf from two curves, tip to tip
    draw: (paint, size) => {
      const middle = size / 2;

      paint.fillStyle = "#fff";
      paint.beginPath();
      paint.moveTo(middle, size * 0.08);
      paint.quadraticCurveTo(size * 0.98, size * 0.4, middle, size * 0.92);
      paint.quadraticCurveTo(size * 0.02, size * 0.4, middle, size * 0.08);
      paint.fill();
    },
  }),
  confetti: defineEffect({
    id: "confetti",
    count: 170,
    colours: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#f78c6b"],
    size: [0.024, 0.05],
    speed: 0.32,
    drift: 0.14,
    spin: 4,
    twinkle: false,
    draw: (paint, size) => {
      paint.fillStyle = "#fff";
      paint.fillRect(size * 0.2, size * 0.35, size * 0.6, size * 0.3);
    },
  }),
  sparkle: defineEffect({
    id: "sparkle",
    count: 140,
    // Warm golds as well as white, so it still shows on light pages
    colours: ["#ffd25e", "#f0a92e", "#fff3c4", "#ffffff"],
    size: [0.024, 0.085],
    speed: 0.035,
    drift: 0.03,
    spin: 0.6,
    twinkle: true,
    draw: (paint, size) => {
      const middle = size / 2;

      softDot(paint, size);
      paint.fillStyle = "#fff";
      paint.beginPath();
      paint.moveTo(middle, 0);
      paint.quadraticCurveTo(middle, middle, size, middle);
      paint.quadraticCurveTo(middle, middle, middle, size);
      paint.quadraticCurveTo(middle, middle, 0, middle);
      paint.quadraticCurveTo(middle, middle, middle, 0);
      paint.fill();
    },
  }),
} satisfies { readonly [Id in EffectId]: Effect & { readonly id: Id } };
