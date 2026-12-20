import type { EnemyWaveController } from '../enemy-wave.types';
import { ZONE, type ZoneId } from '../zone-region.meta';

type LoadZoneEnemiesFnArgs = {
  enemyWaveController: EnemyWaveController;
};

export function loadZoneEnemies(
  zoneId: ZoneId,
  { enemyWaveController }: LoadZoneEnemiesFnArgs,
) {
  const zoneRegion = ZONE[zoneId];

  for (const wave of zoneRegion.enemies) {
    if (Array.isArray(wave)) {
      const waveBuilder = enemyWaveController.buildEnemyWave();

      for (const group of wave) {
        waveBuilder.group(group);
      }

      waveBuilder.enqueue();
    } else {
      enemyWaveController.buildEnemyWave().group(wave).enqueue();
    }
  }
}
