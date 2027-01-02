import { describe, expect, it } from 'vitest';
import type { ZoneId } from './areas/zone';
import { composeGameSession } from './orchestration/game-session-composer';
import type { GameStateSnapshot } from './orchestration/game-session-composer.types';
import { createTestFrameController } from './test/frame-controller';

function toSeconds(timeMs: number) {
  return Number((timeMs / 1000).toFixed(2));
}

export function simulateRun({ clicksPerSec = 2, maxMinutes = 30 } = {}) {
  const frame = createTestFrameController();
  const { gameController, getGameStateSnapshot } = composeGameSession({
    requestFrame: frame.requestFrame,
    cancelFrame: frame.cancelFrame,
  });

  gameController.startSimulation();
  frame.stepFrame(0); // primes LoopController (hasTicked = true)

  const dtMs = 100;
  const maxMs = maxMinutes * 60_000;
  let now = 0;
  let clickAcc = 0;
  let shieldBreaks = 0;
  let wasBroken = false;
  let fullReflects = 0;
  let wasFullReflect = false;
  const buyLog: Array<{ timeSec: number; id: string; tier: number }> = [];
  const shieldBreakLog: Array<{ timeSec: number; waveIndex: number; zoneId: ZoneId }> =
    [];
  const shieldFullReflectLog: Array<{
    timeSec: number;
    waveIndex: number;
    zoneId: ZoneId;
  }> = [];
  const durationMsPerWaveIdx = new Map<number, number>();

  const isRunCleared = (snapshot: GameStateSnapshot): boolean => {
    const lastIdx = snapshot.enemyWave.waves.length - 1;
    if (
      snapshot.enemyWave.currentWave === null &&
      snapshot.enemyWave.currentWaveIndex >= lastIdx
    ) {
      return true;
    }

    return false;
  };

  while (now < maxMs) {
    clickAcc += (clicksPerSec * dtMs) / 1000;
    while (clickAcc >= 1) {
      gameController.dispatchPlayerAction({ action: 'click-on-shield' });
      clickAcc -= 1;
    }

    now += dtMs;
    frame.stepFrame(now);

    const snapshot = getGameStateSnapshot();
    const isBroken = snapshot.player.shieldState === 'broken';
    if (isBroken && !wasBroken) {
      shieldBreaks++;
      shieldBreakLog.push({
        timeSec: toSeconds(now),
        waveIndex: snapshot.enemyWave.currentWaveIndex,
        zoneId: snapshot.enemyWave.currentWave!.zoneId,
      });
    }
    wasBroken = isBroken;

    const isFullReflect = snapshot.player.shieldState === 'full-reflect';
    if (isFullReflect && !wasFullReflect) {
      fullReflects++;
      shieldFullReflectLog.push({
        timeSec: toSeconds(now),
        waveIndex: snapshot.enemyWave.currentWaveIndex,
        zoneId: snapshot.enemyWave.currentWave!.zoneId,
      });
    }
    wasFullReflect = isFullReflect;

    for (const item of snapshot.upgradeShop) {
      if (item.status === 'affordable') {
        gameController.buyUpgrade(item.id);
        buyLog.push({
          timeSec: toSeconds(now),
          id: item.id,
          tier: item.boughtTier + 1,
        });
      }
    }

    const timePerWave =
      (durationMsPerWaveIdx.get(snapshot.enemyWave.currentWaveIndex) ?? 0) + dtMs;
    durationMsPerWaveIdx.set(snapshot.enemyWave.currentWaveIndex, timePerWave);

    if (isRunCleared(snapshot)) {
      break;
    }
  }

  gameController.stopSimulation();
  return {
    clearedInSec: now / 1000,
    clicksPerSec,
    maxMinutes,
    totalWaves: getGameStateSnapshot().enemyWave.waves.length,
    buyLog,
    remainingCurrency: getGameStateSnapshot().wallet,
    shieldBreaks,
    shieldBreakLog,
    fullReflects,
    shieldFullReflectLog,
    durationSecondsPerWave: Array.from(durationMsPerWaveIdx.entries()).map((e) => ({
      waveIndex: e[0],
      duration: toSeconds(e[1]),
    })),
  };
}

describe('Headless Simulation', () => {
  it.each([
    { clicksPerSec: 0 },
    { clicksPerSec: 1 },
    { clicksPerSec: 2 },
    { clicksPerSec: 4 },
  ])('runs with $clicksPerSec clicks per second', ({ clicksPerSec }) => {
    const result = simulateRun({ clicksPerSec, maxMinutes: 30 });
    console.log(result, '\n');

    expect(true).toBe(true);
  });
});
