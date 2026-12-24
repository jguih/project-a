import type { EnemyWaveStateSnapshot } from '../enemy-wave.types';
import type { GameLoopControllerParams } from '../loop.types';
import type { GamePhaseStateSnapshot } from '../phase.types';
import type { PlayerStateSnapshot } from '../player-controller.type';
import type { VitalsStateSnapshot } from '../vitals.types';
import type { GameController } from './game-controller.types';

export type GameStateSnapshot = Readonly<{
  vitals: VitalsStateSnapshot;
  phase: GamePhaseStateSnapshot;
  enemyWave: EnemyWaveStateSnapshot;
  player: PlayerStateSnapshot;
}>;

export type GameStateSnapshotChangeListener = (snapshot: GameStateSnapshot) => void;

export type GameSessionParams = Pick<
  GameLoopControllerParams,
  'requestFrame' | 'cancelFrame'
>;

export interface GameSession extends Readonly<{
  gameController: GameController;
  getGameStateSnapshot(): GameStateSnapshot;
  subscribe(listener: GameStateSnapshotChangeListener): () => void;
}> {}
