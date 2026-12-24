import type {
  DamageActor,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';

export type PushResolvedManifestFn = (
  to: DamageActor['side'],
  manifest: ResolvedDamageManifest,
) => void;

export type ManifestsResolverResult = {
  toPlayer: ResolvedDamageManifest[];
  toEnemy: ResolvedDamageManifest[];
};
