import type { PlayerStateSnapshot } from '../../player-controller.type';
import type { TotalUpgradeStatModifiers } from '../../upgrade.types';

const THORNS_TUNING = {
  /** Base thorns even when reflect charge is empty (0.2 = 20%) */
  baseThornsRatio: 0.2,
  /** Extra thorns added as reflect charge fills (0.2 + 0.3 = 50% at 25/25) */
  baseReflectChargeBonusRatio: 0.3,
  /** Total damage taken is multiplied by this value when in 'full-reflect' mode */
  baseFullReflectRatio: 1.4,
} as const;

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
  thornsModifiers: TotalUpgradeStatModifiers;
};

type ComputeThornsDamageRule = (
  calc: ThornsCalculation,
  args: ComputeThornsDamageArgs,
) => ThornsCalculation;

const applyReflectCharge: ComputeThornsDamageRule = (calc, { playerState }) => {
  if (playerState.shieldState === 'full-reflect') {
    return {
      ...calc,
      ratio: THORNS_TUNING.baseFullReflectRatio,
    };
  }

  const { value, maxValue } = playerState.reflectCharge;
  const fillRatio = value > 0 && maxValue > 0 ? Math.min(1, value / maxValue) : 0;

  return {
    ...calc,
    ratio:
      THORNS_TUNING.baseThornsRatio +
      THORNS_TUNING.baseReflectChargeBonusRatio * fillRatio,
  };
};

const applyModifiers: ComputeThornsDamageRule = (calc, { thornsModifiers }) => {
  return {
    ...calc,
    flat: calc.flat + thornsModifiers.flat,
    mult: calc.mult * thornsModifiers.mult,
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
    ratio: THORNS_TUNING.baseThornsRatio,
    flat: 0,
    mult: 1,
  };

  const resolved = computeThornsDamageRules.reduce(
    (calc, rule) => rule(calc, args),
    initial,
  );

  console.warn(resolved);

  return Math.max(
    0,
    Math.ceil((resolved.rawAmount * resolved.ratio + resolved.flat) * resolved.mult),
  );
}
