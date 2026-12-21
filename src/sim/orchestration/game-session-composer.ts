import { createEnemyWaveController } from '../enemy-wave';
import { createGameLoopController } from '../loop';
import { createGamePhaseController } from '../phase';
import { createVitalsController } from '../vitals';
import { createGameController } from './game-controller';
import type {
  GameSession,
  GameSessionParams,
  GameStateSnapshot,
  GameStateSnapshotChangeListener,
} from './game-session-composer.types';

export function composeGameSession({
  requestFrame,
  cancelFrame,
}: GameSessionParams): GameSession {
  const listeners = new Set<GameStateSnapshotChangeListener>();

  const vitalsController = createVitalsController();
  const enemyWaveController = createEnemyWaveController();
  const gamePhaseController = createGamePhaseController();

  const buildGameSnapshot = (): GameStateSnapshot => {
    return Object.freeze({
      vitals: vitalsController.getVitalsStateSnapshot(),
      enemyWave: enemyWaveController.getEnemyWaveStateSnapshot(),
      phase: gamePhaseController.getGamePhaseStateSnapshot(),
    } as GameStateSnapshot);
  };

  let latestSnapshot: GameStateSnapshot = buildGameSnapshot();

  const publish = (next: GameStateSnapshot) => {
    latestSnapshot = next;
    for (const listener of listeners) {
      listener(latestSnapshot);
    }
  };

  const gameLoopController = createGameLoopController({
    requestFrame,
    cancelFrame,
    onTick: (dtMs) => {
      if (!gamePhaseController.isCombatActive()) return;

      // 1. TODO: Compute enemy damage
      const { incomingDamage } = enemyWaveController.step(dtMs);

      // 2. Apply incoming damage
      vitalsController.applyIncomingDamage(incomingDamage);

      // 3. TODO: Call GamePhaseController to evaluate if any state transition is necessary
      // GamePhaseController isn't aware of any other controller and it shouldn't!
      gamePhaseController.evaluateStateTransition({
        isPlayerAlive: vitalsController.isAlive(),
        enemiesLeftInQueue: enemyWaveController.getRemainingEnemiesCount(),
      });

      publish(buildGameSnapshot());
    },
  });

  const gameController = createGameController({
    vitalsController,
    enemyWaveController,
    gameLoopController,
    gamePhaseController,
    notifyGameStateChange() {
      publish(buildGameSnapshot());
    },
  });

  return {
    gameController,
    getGameStateSnapshot: () => latestSnapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      listener(latestSnapshot);
      return () => listeners.delete(listener);
    },
  };
}
