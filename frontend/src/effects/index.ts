/**
 * Every effect, by the id the integration's select uses, from
 * @timmo001/particles. Typed against the ids, so an id without an effect
 * doesn't compile.
 */
import { effects as shared } from "@timmo001/particles";
import type { Effect, EffectId } from "./define.ts";

export const effects = {
  snow: shared.snow,
  leaves: shared.leaves,
  confetti: shared.confetti,
  sparkle: shared.sparkle,
  hearts: shared.hearts,
  petals: shared.petals,
  stars: shared.stars,
  bubbles: shared.bubbles,
  fireflies: shared.fireflies,
  balloons: shared.balloons,
  embers: shared.embers,
  shooting_stars: shared.shootingStars,
  fireworks: shared.fireworks,
  rain: shared.rain,
} satisfies { readonly [Id in EffectId]: Effect };
