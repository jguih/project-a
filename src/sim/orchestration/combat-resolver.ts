import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../player-controller.type';
import type {
  ManifestsResolverResult,
  PushResolvedManifestFn,
} from './combat-resolver.types';

// #region Rules

function computeThornsDamage(dmgDt: number, playerState: PlayerStateSnapshot): number {
  const shieldResouce = playerState.shieldThornsThreshold;
  const ratio =
    shieldResouce.maxValue > 0 ? shieldResouce.value / shieldResouce.maxValue : 0;
  const rawAmount = dmgDt * ratio;
  return rawAmount >= 0 ? rawAmount : rawAmount * -1;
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
  push: PushResolvedManifestFn,
) {
  if (manifest.from.side !== 'enemy') return;

  if (manifest.kind === 'attack' && manifest.amount > 0) {
    push({
      to: 'player',
      manifest: {
        ...manifest,
        id: damageIdGenerator.next(),
        resolvedAmount: processResolvedDamage(manifest.amount),
      },
    });

    push({
      to: 'thorns',
      manifest: {
        amount: 0,
        from: manifest.to,
        to: manifest.from,
        kind: 'thorns',
      },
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
  const thorns: DamageManifest[] = [];

  const pushResolvedManifest: PushResolvedManifestFn = ({ to, manifest }) => {
    switch (to) {
      case 'enemy':
        toEnemy.push(manifest);
        break;
      case 'player':
        toPlayer.push(manifest);
        break;
      case 'thorns':
        thorns.push(manifest);
      default:
        break;
    }
  };

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      handleFromEnemyManifest(manifest, pushResolvedManifest);
    } else if (manifest.from.side === 'player') {
      handleFromPlayerManifest(manifest);
    }
  }

  return { toPlayer, toEnemy, thornsManifests: thorns };
}

export function resolveThornsManifests(
  dmgDt: number,
  manifests: DamageManifest[],
  playerState: PlayerStateSnapshot,
): ResolvedDamageManifest[] {
  const resolved: ResolvedDamageManifest[] = [];

  for (const manifest of manifests) {
    if (manifest.kind !== 'thorns') continue;
    const thornsDamage = computeThornsDamage(dmgDt, playerState);
    console.warn(thornsDamage);
    if (thornsDamage <= 0) continue;

    resolved.push({
      ...manifest,
      id: damageIdGenerator.next(),
      resolvedAmount: processResolvedDamage(thornsDamage),
    });
  }

  return resolved;
}
