import type {
  DamageActor,
  DamageManifest,
  ResolvedDamageManifest,
} from '../common/damage-manifest.types';

export type PushResolvedManifestFn = (
  args:
    | {
        to: DamageActor['side'];
        manifest: ResolvedDamageManifest;
      }
    | {
        to: 'thorns';
        manifest: DamageManifest;
      },
) => void;

export type ManifestsResolverResult = {
  toPlayer: ResolvedDamageManifest[];
  toEnemy: ResolvedDamageManifest[];
  thornsManifests: DamageManifest[];
};
