import type { ReactionBuckets } from '../common/combat-effects.types';
import type { CombatEvent, VitalsCombatEvent } from '../common/combat-event.types';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';
import type {
  ManifestsResolverResult,
  ResolveCombatEventsContext,
  ResolveDamageManifestsContext,
} from './combat-resolver.types';

// #region Rules

const THORNS_TUNING = {
  /** Base thorns even when reflect charge is empty (0.2 = 20%) */
  baseThornsRatio: 0.2,
  /** Extra thorns added as reflect charge fills (0.2 + 0.2 = 50% at 25/25) */
  reflectChargeBonusRatio: 0.3,
  /** Flat threshold points lost per enemy hit */
  reflectChargeDrainPerHit: 1,
} as const;

type ReflectChargeState = Readonly<{
  value: number;
  maxValue: number;
}>;

function computeThornsDamage(
  totalDamageTaken: number,
  reflectCharge: ReflectChargeState,
): number {
  if (totalDamageTaken <= 0) return 0;

  const fillRatio =
    reflectCharge.maxValue > 0
      ? Math.min(1, reflectCharge.value / reflectCharge.maxValue)
      : 0;
  const thornsRatio =
    THORNS_TUNING.baseThornsRatio + THORNS_TUNING.reflectChargeBonusRatio * fillRatio;

  return totalDamageTaken * thornsRatio;
}

function computeReflectChargeDrain(reflectCharge: ReflectChargeState): number {
  return Math.min(reflectCharge.value, THORNS_TUNING.reflectChargeDrainPerHit);
}

/** Process the resolved damage before it goes into the resolved manifest */
function processResolvedDamage(dmg: number): number {
  return Math.ceil(dmg);
}

// #endregion

let manifestSeq = 0;

function nextManifestId(): string {
  return `damage-manifest:${manifestSeq++}`;
}

function resolveEnemyManifest(
  manifest: DamageManifest,
  fullReflectModeActive: boolean,
): ResolvedDamageManifest | null {
  console.warn('resolving enemy manifest with', fullReflectModeActive);
  if (
    manifest.from.side !== 'enemy' ||
    manifest.kind !== 'attack' ||
    manifest.amount <= 0
  ) {
    return null;
  }

  const rawAmount = fullReflectModeActive ? manifest.amount * 0.5 : manifest.amount;

  return {
    ...manifest,
    id: nextManifestId(),
    resolvedAmount: processResolvedDamage(rawAmount),
  };
}

export function resolveDamageManifests(
  incomingManifests: DamageManifest[],
  context: ResolveDamageManifestsContext,
): ManifestsResolverResult {
  const toVitals: ResolvedDamageManifest[] = [];
  const toEnemyWave: ResolvedDamageManifest[] = [];

  const fullReflectModeActive = context.playerState().fullReflectModeActive;

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      const resolved = resolveEnemyManifest(manifest, fullReflectModeActive);
      if (resolved !== null) toVitals.push(resolved);
    }
    // Player-originated manifests are not handled yet.
  }

  return { toVitals, toEnemyWave };
}

function resolveVitalsCombatEvent(
  event: VitalsCombatEvent,
  reflectCharge: ReflectChargeState,
  buckets: ReactionBuckets,
  fullReflectModeActive: boolean,
): number {
  const totalDamageTaken = event.hpDt + event.shieldDt;
  if (totalDamageTaken <= 0) return 0;

  if (event.attacker) {
    const thornsDamage = fullReflectModeActive
      ? event.resolvedManifestAmount
      : computeThornsDamage(totalDamageTaken, reflectCharge);
    const resolvedAmount = processResolvedDamage(thornsDamage);

    if (resolvedAmount > 0) {
      buckets.toEnemy.push({
        id: nextManifestId(),
        from: { side: 'player' },
        to: event.attacker,
        kind: 'thorns',
        resolvedAmount,
      });
    }
  }

  if (fullReflectModeActive) {
    return 0;
  }

  const drainAmount = computeReflectChargeDrain(reflectCharge);
  if (drainAmount > 0) {
    buckets.toPlayerState.push({
      kind: 'drain-reflect-charge',
      amount: drainAmount,
    });
  }

  return drainAmount;
}

export function resolveCombatEvents(
  events: CombatEvent[],
  context: ResolveCombatEventsContext,
): ReactionBuckets {
  const buckets: ReactionBuckets = {
    toEnemy: [],
    toVitals: [],
    toPlayerState: [],
  };

  const { value, maxValue } = context.playerState().reflectCharge;
  const fullReflectModeActive = context.playerState().fullReflectModeActive;
  let remainingThreshold = value;

  for (const event of events) {
    if (event.kind === 'player-damaged') {
      const drained = resolveVitalsCombatEvent(
        event,
        { value: remainingThreshold, maxValue },
        buckets,
        fullReflectModeActive,
      );
      remainingThreshold -= drained;
    }
  }

  return buckets;
}
