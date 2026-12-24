import { createEnemyWaveController } from '../enemy-wave';
import { createGameLoopController } from '../loop';
import { createPlayerController } from '../player-controller';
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
  const playerController = createPlayerController();

  const buildGameSnapshot = (): GameStateSnapshot => {
    const snapshot: GameStateSnapshot = {
      vitals: vitalsController.getVitalsStateSnapshot(),
      enemyWave: enemyWaveController.getEnemyWaveStateSnapshot(),
      player: playerController.getPlayerStateSnapshot(),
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

  const maybePublish = (next: GameStateSnapshot) => {
    if (
      latestSnapshot.enemyWave === next.enemyWave &&
      latestSnapshot.vitals === next.vitals &&
      latestSnapshot.player === next.player
    )
      return;

    publish(next);
  };

  const gameLoopController = createGameLoopController({
    requestFrame,
    cancelFrame,
    onTick: (dtMs) => {
      // 1. Collect player and enemies actions
      playerController.step(dtMs);
      const { manifests } = enemyWaveController.step(dtMs);

      // 2. Resolve damage manifests
      const { toPlayer, toEnemy } = resolveDamageManifests(manifests, playerController);

      // 2. Apply all incoming damage
      vitalsController.applyIncomingDamage(toPlayer);
      enemyWaveController.applyIncomingDamageToCurrentWave(toEnemy);

      maybePublish(buildGameSnapshot());
    },
  });

  const gameController = createGameController({
    gameLoopController,
    playerController,
    enemyWaveController,
    notifyGameStateChange() {
      maybePublish(buildGameSnapshot());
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
