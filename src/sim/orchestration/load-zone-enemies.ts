import { ZONE, type ZoneId } from '../areas/zone';
import type {
  EnemyGroup,
  EnemyGroupDefinition,
  EnemyWaveController,
  EnemyWaveId,
} from '../enemy-wave.types';

type LoadZoneEnemiesFnArgs = {
  enemyWaveController: EnemyWaveController;
};

function buildGroupFromDefinition(
  definition: EnemyGroupDefinition,
  zoneId: ZoneId,
  waveId: EnemyWaveId,
  groupIndex: number,
): EnemyGroup {
  return {
    ...definition,
    activeAmount: definition.amount,
    attackTimerMs: 0,
    id: `z[${zoneId}]:w[${waveId}]:i[${groupIndex}]`,
  };
}

export function loadZoneEnemies(
  zoneId: ZoneId,
  { enemyWaveController }: LoadZoneEnemiesFnArgs,
) {
  const zoneRegion = ZONE[zoneId];
  let groupIndex = 0;
  let waveIndex = 0;

  for (const wave of zoneRegion.enemies) {
    const waveId = `z[${zoneId}]:i[${waveIndex}]`;

    if (Array.isArray(wave)) {
      const waveBuilder = enemyWaveController.buildEnemyWave(waveId);

      for (const group of wave) {
        waveBuilder.group(buildGroupFromDefinition(group, zoneId, waveId, groupIndex));
        groupIndex++;
      }

      waveBuilder.enqueue();
      waveIndex++;
    } else {
      enemyWaveController
        .buildEnemyWave(waveId)
        .group(buildGroupFromDefinition(wave, zoneId, waveId, groupIndex))
        .enqueue();
      groupIndex++;
      waveIndex++;
    }
  }
}
