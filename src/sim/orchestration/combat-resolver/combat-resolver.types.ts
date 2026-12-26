import type { ResolvedDamageManifest } from '../../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';

export type ResolvedManifestsBuckets = Readonly<{
  toVitals: ResolvedDamageManifest[];
  toEnemyWave: ResolvedDamageManifest[];
}>;

export type ManifestsResolverResult = ResolvedManifestsBuckets;

export type ResolveCombatEventsContext = Readonly<{
  playerState: () => PlayerStateSnapshot;
}>;

export type ResolveDamageManifestsContext = ResolveCombatEventsContext;
