import type { VitalsCombatEvent } from '../../common/combat-event.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';

const THORNS_TUNING = {
  /** Base thorns even when reflect charge is empty (0.2 = 20%) */
  baseThornsRatio: 0.2,
  /** Extra thorns added as reflect charge fills (0.2 + 0.2 = 50% at 25/25) */
  reflectChargeBonusRatio: 0.3,
  /** Flat threshold points lost per enemy hit */
  reflectChargeDrainPerHit: 1,
  /** Total damage taken is multiplied by this value when in 'full-reflect' mode */
  fullReflectModifier: 1.4,
} as const;

type ComputeThornsDamageRule = (
  totalDamageTaken: number,
  args: ComputeThornsDamageArgs,
) => number;

type ComputeThornsDamageArgs = {
  event?: VitalsCombatEvent;
  playerState: PlayerStateSnapshot;
};

const applyReflectCharge: ComputeThornsDamageRule = (
  totalDamageTaken,
  { playerState },
) => {
  const calculateThorns = () => {
    const fillRatio = Math.min(
      1,
      playerState.reflectCharge.value / playerState.reflectCharge.maxValue,
    );
    const thornsRatio =
      THORNS_TUNING.baseThornsRatio + THORNS_TUNING.reflectChargeBonusRatio * fillRatio;

    return totalDamageTaken * thornsRatio;
  };

  return playerState.shieldState === 'full-reflect'
    ? totalDamageTaken * THORNS_TUNING.fullReflectModifier
    : calculateThorns();
};

const ceil: ComputeThornsDamageRule = (totalDamageTaken) => {
  return Math.ceil(totalDamageTaken);
};

const computeThornsDamageRules = [applyReflectCharge, ceil];

export function computeThornsDamage(
  rawAmount: number,
  args: ComputeThornsDamageArgs,
): number {
  const resolvedAmount = computeThornsDamageRules.reduce((prev, rule) => {
    return rule(prev, args);
  }, rawAmount);

  return resolvedAmount;
}
