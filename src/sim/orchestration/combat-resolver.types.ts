import type { ResolvedDamageManifest } from '../common/damage-manifest.types';

export type ManifestsResolverResult = {
  toPlayer: ResolvedDamageManifest[];
  toEnemy: ResolvedDamageManifest[];
};
