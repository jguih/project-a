import { createEnemyWaveController } from '../enemy-wave';
import { createGameLoopController } from '../loop';
import { createGamePhaseController } from '../phase';
import { createVitalsController } from '../vitals';
import { resolveDamageManifests } from './combat-resolver';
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
    const snapshot: GameStateSnapshot = {
      vitals: vitalsController.getVitalsStateSnapshot(),
      enemyWave: enemyWaveController.getEnemyWaveStateSnapshot(),
      phase: gamePhaseController.getGamePhaseStateSnapshot(),
    };

    return snapshot;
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

      // 1. TODO: Resolve all raw damage (player and enemies)
      const { manifests } = enemyWaveController.step(dtMs);

      const { toPlayer, toEnemy } = resolveDamageManifests(manifests);

      // 2. Apply all incoming damage
      vitalsController.applyIncomingDamage(toPlayer);
      enemyWaveController.applyIncomingDamageToCurrentWave(toEnemy);

      // 3. Evaluate win and defeat condition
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
