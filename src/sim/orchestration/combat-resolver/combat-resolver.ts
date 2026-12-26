import type { ReactionBuckets } from '../../common/combat-effects.types';
import type { CombatEvent, VitalsCombatEvent } from '../../common/combat-event.types';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';
import type {
  ManifestsResolverResult,
  ResolveCombatEventsContext,
  ResolveDamageManifestsContext,
} from './combat-resolver.types';
import { computeEnemyDamage } from './enemy-damage';
import { computeThornsDamage } from './thorns-damage';

// #region Rules

const COMBAT_RESOLVER_CONFIG = {
  /** Flat threshold points lost per enemy hit */
  reflectChargeDrainPerHit: 1,
} as const;

function computeReflectChargeDrain(): number {
  return COMBAT_RESOLVER_CONFIG.reflectChargeDrainPerHit;
}

// #endregion

let manifestSeq = 0;

function nextManifestId(): string {
  return `damage-manifest:${manifestSeq++}`;
}

function resolveEnemyManifest(
  manifest: DamageManifest,
  playerState: PlayerStateSnapshot,
): ResolvedDamageManifest | null {
  if (manifest.from.side !== 'enemy' || manifest.kind !== 'attack') {
    return null;
  }

  return {
    ...manifest,
    id: nextManifestId(),
    resolvedAmount: computeEnemyDamage(manifest.amount, { playerState }),
  };
}

export function resolveDamageManifests(
  incomingManifests: DamageManifest[],
  context: ResolveDamageManifestsContext,
): ManifestsResolverResult {
  const toVitals: ResolvedDamageManifest[] = [];
  const toEnemyWave: ResolvedDamageManifest[] = [];

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      const resolved = resolveEnemyManifest(manifest, context.playerState());
      if (resolved !== null) toVitals.push(resolved);
    }
    // Player-originated manifests are not handled yet.
  }

  return { toVitals, toEnemyWave };
}

function resolveVitalsCombatEvent(
  event: VitalsCombatEvent,
  buckets: ReactionBuckets,
  playerState: PlayerStateSnapshot,
) {
  if (event.kind === 'player-damaged' && event.attacker) {
    const thornsDamage = computeThornsDamage({ event, playerState });

    buckets.toEnemy.push({
      id: nextManifestId(),
      from: { side: 'player' },
      to: event.attacker,
      kind: 'thorns',
      resolvedAmount: thornsDamage,
    });

    buckets.toPlayerState.push({
      kind: 'drain-reflect-charge',
      amount: computeReflectChargeDrain(),
    });
  }

  if (event.kind === 'player-defeated') {
    buckets.toPlayerState.push({
      kind: 'break-shield',
    });
  }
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

  for (const event of events) {
    if (event.kind === 'player-damaged' || event.kind === 'player-defeated') {
      resolveVitalsCombatEvent(event, buckets, context.playerState());
      continue;
    }

    if (event.kind === 'shield-recovered') {
      buckets.toVitals.push({
        kind: 'reset',
      });
    }
  }

  return buckets;
}
