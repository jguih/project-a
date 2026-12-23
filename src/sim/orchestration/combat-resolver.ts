import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';

function createDamageIdGenerator(prefix = 'dmg') {
  let seq = 0;

  return {
    next(): string {
      return `${prefix}:${seq++}`;
    },
    reset(): void {
      seq = 0;
    },
  };
}

const damageIdGenerator = createDamageIdGenerator();

export function resolveDamageManifests(incomingManifests: DamageManifest[]): {
  toPlayer: ResolvedDamageManifest[];
  toEnemy: ResolvedDamageManifest[];
} {
  const toPlayer: ResolvedDamageManifest[] = [];
  const toEnemy: ResolvedDamageManifest[] = [];

  for (const manifest of incomingManifests) {
    if (
      manifest.from.side === 'enemy' &&
      manifest.kind === 'attack' &&
      manifest.amount > 0
    ) {
      toPlayer.push({
        ...manifest,
        id: damageIdGenerator.next(),
        resolvedAmount: manifest.amount,
      });

      toEnemy.push({
        id: damageIdGenerator.next(),
        from: manifest.to,
        to: manifest.from,
        kind: 'thorns',
        resolvedAmount: Math.max(Math.max(manifest.amount, 2) / 2, 1), // TODO: apply shield stats multiplier
      });
    }
  }

  return { toPlayer, toEnemy };
}
