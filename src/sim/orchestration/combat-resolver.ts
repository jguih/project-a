import type {
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damange-manifest.types';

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
      toPlayer.push({ ...manifest, resolvedAmount: manifest.amount });

      toEnemy.push({
        from: manifest.to,
        to: manifest.from,
        kind: 'thorns',
        resolvedAmount: Math.max(Math.max(manifest.amount, 2) / 2, 1), // TODO: apply shield stats multiplier
      });
    }
  }

  return { toPlayer, toEnemy };
}
