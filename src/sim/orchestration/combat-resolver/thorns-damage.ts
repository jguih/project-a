import type { PlayerAttributes } from '../../common/player-attributes';
import type { PlayerStateSnapshot } from '../../player-controller.type';
import { computeActiveThornsRatio } from '../player-attributes';

type ThornsCalculation = {
  /** Unmodified incoming damage; kept separate so ratio rules never compound */
  readonly rawAmount: number;
  /** Final thorns ratio applied to rawAmount */
  ratio: number;
  /** Flat thorns damage added after ratio scaling */
  flat: number;
  /** Multiplicative upgrade factor (1 = no bonus, 1.15 = +15%) */
  mult: number;
};

type ComputeThornsDamageArgs = {
  playerState: PlayerStateSnapshot;
  playerAttributes: PlayerAttributes;
};

type ComputeThornsDamageRule = (
  calc: ThornsCalculation,
  args: ComputeThornsDamageArgs,
) => ThornsCalculation;

const applyReflectCharge: ComputeThornsDamageRule = (
  calc,
  { playerState, playerAttributes },
) => {
  const ratio = computeActiveThornsRatio(playerState, playerAttributes);

  return {
    ...calc,
    ratio,
  };
};

const applyModifiers: ComputeThornsDamageRule = (calc, { playerAttributes }) => {
  return {
    ...calc,
    flat: calc.flat + playerAttributes.thornsFlat,
    mult: calc.mult * playerAttributes.thornsMult,
  };
};

const computeThornsDamageRules: readonly ComputeThornsDamageRule[] = [
  applyReflectCharge,
  applyModifiers,
];

export function computeThornsDamage(
  rawAmount: number,
  args: ComputeThornsDamageArgs,
): number {
  if (rawAmount <= 0) return 0;

  const initial: ThornsCalculation = {
    rawAmount,
    ratio: args.playerAttributes.thornsRatio,
    flat: 0,
    mult: 1,
  };

  const resolved = computeThornsDamageRules.reduce(
    (calc, rule) => rule(calc, args),
    initial,
  );

  return Math.max(
    0,
    Math.ceil((resolved.rawAmount * resolved.ratio + resolved.flat) * resolved.mult),
  );
}
