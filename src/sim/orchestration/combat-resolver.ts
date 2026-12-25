import type {
  PlayerStateCombatEffect,
  ReactionBuckets,
  VitalsCombatEffect,
} from '../common/combat-effects.types';
import type { CombatEvent, VitalsCombatEvent } from '../common/combat-event.types';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../player-controller.type';
import type { ManifestsResolverResult } from './combat-resolver.types';

// #region Rules

function computeThornsDamage(dmgDt: number, playerState: PlayerStateSnapshot): number {
  const shieldResouce = playerState.shieldThornsThreshold;
  const ratio =
    shieldResouce.maxValue > 0 ? shieldResouce.value / shieldResouce.maxValue : 0;
  const rawAmount = dmgDt * ratio;
  return Math.abs(rawAmount);
}

/** Process the resolved damage before it goes into the resolved manifest */
function processResolvedDamage(dmg: number): number {
  return Math.ceil(dmg);
}

// #endregion

let seq = 0;

const damageIdGenerator = {
  next(): string {
    return `damage-manifest:${seq++}`;
  },
  reset(): void {
    seq = 0;
  },
};

function handleFromEnemyManifest(
  manifest: DamageManifest,
  { pushToPlayer }: { pushToPlayer: (manifest: ResolvedDamageManifest) => void },
) {
  if (manifest.from.side !== 'enemy') return;

  if (manifest.kind === 'attack' && manifest.amount > 0) {
    pushToPlayer({
      ...manifest,
      id: damageIdGenerator.next(),
      resolvedAmount: processResolvedDamage(manifest.amount),
    });
  }
}

function handleFromPlayerManifest(manifest: DamageManifest) {
  if (manifest.to.side !== 'player') return;

  return;
}

export function resolveDamageManifests(
  incomingManifests: DamageManifest[],
): ManifestsResolverResult {
  const toPlayer: ResolvedDamageManifest[] = [];
  const toEnemy: ResolvedDamageManifest[] = [];

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      handleFromEnemyManifest(manifest, {
        pushToPlayer: (manifest) => toPlayer.push(manifest),
      });
    } else if (manifest.from.side === 'player') {
      handleFromPlayerManifest(manifest);
    }
  }

  return { toPlayer, toEnemy };
}

function resolveVitalsCombatEvent(
  event: VitalsCombatEvent,
  {
    playerState,
    pushToEnemy,
    pushToPlayerState,
  }: {
    playerState: () => PlayerStateSnapshot;
    pushToEnemy: (manifest: ResolvedDamageManifest) => void;
    pushToPlayerState: (effect: PlayerStateCombatEffect) => void;
  },
) {
  const dmgDt = event.hpDt + event.shieldDt;

  if (event.attacker) {
    const thornsDamage = computeThornsDamage(dmgDt, playerState());
    pushToEnemy({
      id: damageIdGenerator.next(),
      from: { side: 'player' },
      to: event.attacker,
      kind: 'thorns',
      resolvedAmount: processResolvedDamage(thornsDamage),
    });
  }

  if (dmgDt > 0) {
    pushToPlayerState({
      kind: 'drain-threshold',
      amount: 1,
    });
  }
}

export function resolveCombatEvents(
  events: CombatEvent[],
  { playerState }: { playerState: () => PlayerStateSnapshot },
): ReactionBuckets {
  const toEnemy: ResolvedDamageManifest[] = [];
  const toVitals: VitalsCombatEffect[] = [];
  const toPlayerState: PlayerStateCombatEffect[] = [];

  const pushToEnemy = (manifest: ResolvedDamageManifest) => toEnemy.push(manifest);
  const pushToPlayerState = (effect: PlayerStateCombatEffect) =>
    toPlayerState.push(effect);

  for (const event of events) {
    if (event.kind === 'player-damaged')
      resolveVitalsCombatEvent(event, { playerState, pushToEnemy, pushToPlayerState });
  }

  return {
    toEnemy,
    toPlayerState,
    toVitals,
  };
}
