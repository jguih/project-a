import type { EnemyWaveStateSnapshot } from '../enemy-wave.types';
import type { GameLoopControllerParams } from '../loop.types';
import type { GamePhaseStateSnapshot } from '../phase.types';
import type { VitalsStateSnapshot } from '../vitals.types';
import type { GameController } from './game-controller.types';

export type GameSnapshot = Readonly<{
  vitals: VitalsStateSnapshot;
  phase: GamePhaseStateSnapshot;
  enemyWave: EnemyWaveStateSnapshot;
}>;

export type GameSnapshotChangeListener = (snapshot: GameSnapshot) => void;

export type GameSessionParams = Pick<GameLoopControllerParams, 'requestFrame' | 'cancelFrame'>

export interface GameSession extends Readonly<{
  gameController: GameController;
  getGameSnapshot(): GameSnapshot;
  subscribe(listener: GameSnapshotChangeListener): () => void;
}> {}
