import type { ReactionBuckets } from '../common/combat-effects.types';
import type { CombatEvent, VitalsCombatEvent } from '../common/combat-event.types';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../player-controller.type';
import type {
  ManifestsResolverResult,
  ReactionDraft,
  ResolveCombatEventsContext,
} from './combat-resolver.types';

// #region Rules

function computeThornsDamage(
  totalDamageTaken: number,
  playerState: PlayerStateSnapshot,
): number {
  const { value, maxValue } = playerState.shieldThornsThreshold;
  if (totalDamageTaken <= 0 || value <= 0 || maxValue <= 0) return 0;

  const ratio = value / maxValue;
  return totalDamageTaken * ratio;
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

function resolveEnemyManifest(manifest: DamageManifest): ResolvedDamageManifest | null {
  if (
    manifest.from.side !== 'enemy' ||
    manifest.kind !== 'attack' ||
    manifest.amount <= 0
  ) {
    return null;
  }

  return {
    ...manifest,
    id: nextManifestId(),
    resolvedAmount: processResolvedDamage(manifest.amount),
  };
}

export function resolveDamageManifests(
  incomingManifests: DamageManifest[],
): ManifestsResolverResult {
  const toVitals: ResolvedDamageManifest[] = [];
  const toEnemyWave: ResolvedDamageManifest[] = [];

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      const resolved = resolveEnemyManifest(manifest);
      if (resolved !== null) toVitals.push(resolved);
    }
    // Player-originated manifests are not handled yet.
  }

  return { toVitals, toEnemyWave };
}

function resolveVitalsCombatEvent(
  event: VitalsCombatEvent,
  context: ResolveCombatEventsContext,
  buckets: ReactionDraft,
): void {
  const totalDamageTaken = event.hpDt + event.shieldDt;
  if (totalDamageTaken <= 0) return;

  if (event.attacker) {
    const thornsDamage = computeThornsDamage(totalDamageTaken, context.playerState());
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

  buckets.toPlayerState.push({
    kind: 'drain-threshold',
    amount: 1,
  });
}

export function resolveCombatEvents(
  events: CombatEvent[],
  context: ResolveCombatEventsContext,
): ReactionBuckets {
  const buckets: ReactionDraft = {
    toEnemy: [],
    toVitals: [],
    toPlayerState: [],
  };

  for (const event of events) {
    if (event.kind === 'player-damaged') {
      resolveVitalsCombatEvent(event, context, buckets);
    }
  }

  return buckets;
}
