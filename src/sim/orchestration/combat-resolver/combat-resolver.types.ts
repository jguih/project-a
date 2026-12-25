import type { ResolvedDamageManifest } from '../../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';

export type ManifestsResolverResult = {
  toVitals: ResolvedDamageManifest[];
  toEnemyWave: ResolvedDamageManifest[];
};

export type ResolveCombatEventsContext = Readonly<{
  playerState: () => PlayerStateSnapshot;
}>;

export type ResolveDamageManifestsContext = ResolveCombatEventsContext;
