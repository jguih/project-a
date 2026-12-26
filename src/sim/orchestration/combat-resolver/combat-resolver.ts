import type { ReactionBuckets } from '../../common/combat-effects.types';
import type { CombatEvent, VitalsCombatEvent } from '../../common/combat-event.types';
import type { DamageManifest } from '../../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';
import type {
  ManifestsResolverResult,
  ResolveCombatEventsContext,
  ResolveDamageManifestsContext,
  ResolvedManifestsBuckets,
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
  buckets: ResolvedManifestsBuckets,
  playerState: PlayerStateSnapshot,
): void {
  if (
    manifest.from.side !== 'enemy' ||
    manifest.kind !== 'attack' ||
    manifest.to.side !== 'player'
  ) {
    return;
  }

  buckets.toVitals.push({
    ...manifest,
    id: nextManifestId(),
    resolvedAmount: computeEnemyDamage(manifest.amount, { playerState }),
  });

  if (playerState.shieldState === 'full-reflect') {
    buckets.toEnemyWave.push({
      id: nextManifestId(),
      to: manifest.from,
      from: manifest.to,
      kind: 'thorns',
      resolvedAmount: computeThornsDamage(manifest.amount, { playerState }),
    });
  }
}

export function resolveDamageManifests(
  incomingManifests: DamageManifest[],
  context: ResolveDamageManifestsContext,
): ManifestsResolverResult {
  const buckets: ResolvedManifestsBuckets = {
    toVitals: [],
    toEnemyWave: [],
  };

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      resolveEnemyManifest(manifest, buckets, context.playerState());
    }
    // Player-originated manifests are not handled yet.
  }

  return buckets;
}

function resolveVitalsCombatEvent(
  event: VitalsCombatEvent,
  buckets: ReactionBuckets,
  playerState: PlayerStateSnapshot,
) {
  switch (event.kind) {
    case 'player-defeated': {
      buckets.toPlayerState.push({
        kind: 'break-shield',
      });
      break;
    }
    case 'player-damaged': {
      if (!event.attacker) break;

      if (playerState.shieldState === 'whole') {
        /**
         * Thorns damage during 'full-reflect' mode is handled in phase (2)
         * as a resolved manifest
         */
        const totalDamageTaken = event.hpDt + event.shieldDt;
        const thornsDamage = computeThornsDamage(totalDamageTaken, {
          event,
          playerState,
        });

        buckets.toEnemy.push({
          id: nextManifestId(),
          from: { side: 'player' },
          to: event.attacker,
          kind: 'thorns',
          resolvedAmount: thornsDamage,
        });
      }

      buckets.toPlayerState.push({
        kind: 'drain-reflect-charge',
        amount: computeReflectChargeDrain(),
      });

      break;
    }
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
