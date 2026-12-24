import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';
import type { PlayerController, PlayerStateSnapshot } from '../player-controller.type';
import type {
  ManifestsResolverResult,
  PushResolvedManifestFn,
} from './combat-resolver.types';

// #region Rules

function computeThornsDamage(
  manifest: DamageManifest,
  playerState: PlayerStateSnapshot,
): number {
  const shieldResouce = playerState.shieldThornsThreshold;
  const ratio =
    shieldResouce.maxValue > 0 ? shieldResouce.value / shieldResouce.maxValue : 0;
  const rawAmount = manifest.amount * ratio;
  return rawAmount;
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
  playerState: PlayerStateSnapshot,
) {
  if (manifest.from.side !== 'enemy') return;

  if (manifest.kind === 'attack' && manifest.amount > 0) {
    push('player', {
      ...manifest,
      id: damageIdGenerator.next(),
      resolvedAmount: manifest.amount,
    });

    const thornsDamage = computeThornsDamage(manifest, playerState);
    if (thornsDamage > 0)
      push('enemy', {
        id: damageIdGenerator.next(),
        from: manifest.to,
        to: manifest.from,
        kind: 'thorns',
        resolvedAmount: thornsDamage,
      });
  }
}

function handleFromPlayerManifest(manifest: DamageManifest) {
  if (manifest.to.side !== 'player') return;

  return;
}

export function resolveDamageManifests(
  incomingManifests: DamageManifest[],
  playerController: PlayerController,
): ManifestsResolverResult {
  const toPlayer: ResolvedDamageManifest[] = [];
  const toEnemy: ResolvedDamageManifest[] = [];

  const pushResolvedManifest: PushResolvedManifestFn = (to, manifest) => {
    switch (to) {
      case 'enemy':
        toEnemy.push(manifest);
        break;
      case 'player':
        toPlayer.push(manifest);
        break;
      default:
        break;
    }
  };

  for (const manifest of incomingManifests) {
    if (manifest.from.side === 'enemy') {
      handleFromEnemyManifest(
        manifest,
        pushResolvedManifest,
        playerController.getPlayerStateSnapshot(),
      );
    } else if (manifest.from.side === 'player') {
      handleFromPlayerManifest(manifest);
    }
  }

  return { toPlayer, toEnemy };
}
