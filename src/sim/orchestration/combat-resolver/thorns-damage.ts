import type { VitalsCombatEvent } from '../../common/combat-event.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';

const THORNS_TUNING = {
  /** Base thorns even when reflect charge is empty (0.2 = 20%) */
  baseThornsRatio: 0.2,
  /** Extra thorns added as reflect charge fills (0.2 + 0.2 = 50% at 25/25) */
  reflectChargeBonusRatio: 0.3,
  /** Flat threshold points lost per enemy hit */
  reflectChargeDrainPerHit: 1,
  damageOnFullReflect: 10,
} as const;

type ComputeThornsDamageRule = (
  totalDamageTaken: number,
  args: ComputeThornsDamageArgs,
) => number;

type ComputeThornsDamageArgs = {
  event: VitalsCombatEvent;
  playerState: PlayerStateSnapshot;
};

const computeTotalDamageTaken = (event: VitalsCombatEvent) => {
  if (event.kind !== 'player-damaged') return 0;
  return event.hpDt + event.shieldDt;
};

const applyFullReflectMode: ComputeThornsDamageRule = (
  totalDamageTaken,
  { playerState },
) => {
  const computeThornsDamage = () => {
    const fillRatio = Math.min(
      1,
      playerState.reflectCharge.value / playerState.reflectCharge.maxValue,
    );
    const thornsRatio =
      THORNS_TUNING.baseThornsRatio + THORNS_TUNING.reflectChargeBonusRatio * fillRatio;

    return totalDamageTaken * thornsRatio;
  };

  const thornsDamage =
    playerState.shieldState === 'full-reflect'
      ? THORNS_TUNING.damageOnFullReflect
      : computeThornsDamage();

  return thornsDamage;
};

const ceil: ComputeThornsDamageRule = (totalDamageTaken) => {
  return Math.ceil(totalDamageTaken);
};

const computeThornsDamageRules = [applyFullReflectMode, ceil];

export function computeThornsDamage(args: ComputeThornsDamageArgs): number {
  const resolvedAmount = computeThornsDamageRules.reduce((prev, rule) => {
    return rule(prev, args);
  }, computeTotalDamageTaken(args.event));

  return resolvedAmount;
}
