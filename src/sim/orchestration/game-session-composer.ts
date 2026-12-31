import type { PlayerAttributesGetter } from '../common/player-attributes';
import { createEnemyWaveController } from '../enemy-wave';
import { createGameLoopController } from '../loop';
import { createPlayerController } from '../player-controller';
import { createUpgradeController } from '../upgrade';
import { createVitalsController } from '../vitals';
import { createWalletController } from '../wallet';
import {
  resolveCombatEvents,
  resolveDamageManifests,
} from './combat-resolver/combat-resolver';
import { computeCurrencyRewards } from './currency-rewards';
import { createGameController } from './game-controller';
import type {
  GameSession,
  GameSessionParams,
  GameStateSnapshot,
  GameStateSnapshotChangeListener,
} from './game-session-composer.types';
import { computePlayerAttributes } from './player-attributes';

export function composeGameSession({
  requestFrame,
  cancelFrame,
}: GameSessionParams): GameSession {
  const listeners = new Set<GameStateSnapshotChangeListener>();

  const upgradeController = createUpgradeController();
  const getPlayerAttributes: PlayerAttributesGetter = () =>
    computePlayerAttributes(upgradeController.getModifiers);

  const vitalsController = createVitalsController({ getPlayerAttributes });
  const enemyWaveController = createEnemyWaveController();
  const playerController = createPlayerController({
    getPlayerAttributes,
  });
  const walletController = createWalletController();

  const gameLoopController = createGameLoopController({
    requestFrame,
    cancelFrame,
    onTick: (dtMs) => {
      // 1. Collect player and enemies actions
      const { events: playerEvents } = playerController.step(dtMs);
      const { manifests } = enemyWaveController.step(dtMs);

      const playerAttributes = computePlayerAttributes(upgradeController.getModifiers);

      // 2. Resolve damage manifests
      const primary = resolveDamageManifests(manifests, {
        playerState: playerController.getPlayerStateSnapshot(),
        playerAttributes,
      });

      // 3. Apply primary damage instances
      const vitalsEvents = vitalsController.applyIncomingDamage(primary.toVitals);
      const enemyWaveEvents = enemyWaveController.applyIncomingDamageToCurrentWave(
        primary.toEnemyWave,
      );

      // 4. Resolve secondary damage events
      const effects = resolveCombatEvents(
        [...playerEvents, ...vitalsEvents, ...enemyWaveEvents],
        {
          playerState: playerController.getPlayerStateSnapshot(),
          playerAttributes,
        },
      );

      // 5. Apply combat effects
      const secondaryEnemyWaveEvents =
        enemyWaveController.applyIncomingDamageToCurrentWave(effects.toEnemyWaveDamage);
      vitalsController.applyEffects(effects.toVitals);
      enemyWaveController.applyEffects(effects.toEnemyWave);
      playerController.applyEffects(effects.toPlayerState);

      // 6. Award currency
      const currencyRewards = computeCurrencyRewards([
        ...enemyWaveEvents,
        ...secondaryEnemyWaveEvents,
      ]);
      walletController.applyCurrencyRewards(currencyRewards);

      publish(buildGameSnapshot());
    },
  });

  const gameController = createGameController({
    gameLoopController,
    playerController,
    enemyWaveController,
    upgradeController,
    walletController,
    vitalsController,
    getPlayerAttributes,
    notifyGameStateChange() {
      publish(buildGameSnapshot());
    },
  });

  const buildGameSnapshot = (): GameStateSnapshot => {
    const snapshot: GameStateSnapshot = {
      vitals: vitalsController.getVitalsStateSnapshot(),
      enemyWave: enemyWaveController.getEnemyWaveStateSnapshot(),
      player: playerController.getPlayerStateSnapshot(),
      wallet: walletController.getWalletStateSnapshot(),
      upgradeShop: gameController.getUpgradeShotSnapshot(),
      playerAttributes: getPlayerAttributes(),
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
