import type { EffectsBuckets } from '../../common/combat-effects.types';
import type { CombatEvent } from '../../common/combat-event.types';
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

  if (manifest.amount <= 0) return;

  if (playerState.shieldState === 'full-reflect') {
    /**
     * Full-reflect thorns managed here, so it scales of the
     * raw enemy damage instead of damage taken
     */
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
  { playerState }: ResolveDamageManifestsContext,
): ManifestsResolverResult {
  const buckets: ResolvedManifestsBuckets = {
    toVitals: [],
    toEnemyWave: [],
  };

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      resolveEnemyManifest(manifest, buckets, playerState);
    }
    // Player-originated manifests are not handled yet.
  }

  return buckets;
}

export function resolveCombatEvents(
  events: CombatEvent[],
  { playerState }: ResolveCombatEventsContext,
): EffectsBuckets {
  const effects: EffectsBuckets = {
    toEnemyWave: [],
    toVitals: [],
    toPlayerState: [],
  };

  for (const event of events) {
    switch (event.kind) {
      case 'player-defeated': {
        effects.toPlayerState.push({
          kind: 'break-shield',
        });
        effects.toEnemyWave.push({ kind: 'pause' });
        break;
      }
      case 'shield-recovered': {
        effects.toVitals.push({
          kind: 'reset',
        });
        effects.toEnemyWave.push({ kind: 'retreat-waves', count: 2 });
        effects.toEnemyWave.push({ kind: 'resume' });
        break;
      }
      case 'player-damaged': {
        if (!event.attacker) break;
        if (playerState.shieldState !== 'whole') {
          /**
           * Thorns damage during 'full-reflect' mode is handled in phase (2)
           * as a resolved manifest
           */
          break;
        }

        const totalDamageTaken = event.hpDt + event.shieldDt;
        if (totalDamageTaken <= 0) break;

        const thornsDamage = computeThornsDamage(totalDamageTaken, {
          event,
          playerState,
        });

        effects.toEnemyWave.push({
          kind: 'thorns',
          resolvedManifest: {
            id: nextManifestId(),
            from: { side: 'player' },
            to: event.attacker,
            kind: 'thorns',
            resolvedAmount: thornsDamage,
          },
        });

        effects.toPlayerState.push({
          kind: 'drain-reflect-charge',
          amount: computeReflectChargeDrain(),
        });

        break;
      }
    }
  }

  return effects;
}
