import { ZONES, type ZoneId } from '../areas/zone';
import { buildEnemyGroupFromDefinition } from '../enemy-wave-factory';
import type { EnemyWaveController } from '../enemy-wave.types';

type LoadZoneEnemiesFnArgs = {
  enemyWaveController: EnemyWaveController;
};

function buildWaveId(zoneId: ZoneId, waveIndex: number) {
  return `z[${zoneId}]:i[${waveIndex}]`;
}

export function loadZoneEnemies(
  zoneId: ZoneId,
  { enemyWaveController }: LoadZoneEnemiesFnArgs,
) {
  const zone = ZONES[zoneId];
  let waveIndex = 0;

  for (const wave of zone.enemies) {
    const waveId = buildWaveId(zoneId, waveIndex);
    let groupIndex = 0;

    if (Array.isArray(wave)) {
      const waveBuilder = enemyWaveController.buildEnemyWave(waveId, {
        zoneId: zoneId,
        zoneName: zone.name,
      });

      for (const group of wave) {
        waveBuilder.group(
          buildEnemyGroupFromDefinition(group, zoneId, waveIndex, groupIndex),
        );
        groupIndex++;
      }

      waveBuilder.enqueue();
      waveIndex++;
    } else {
      enemyWaveController
        .buildEnemyWave(waveId, {
          zoneId: zoneId,
          zoneName: zone.name,
        })
        .group(buildEnemyGroupFromDefinition(wave, zoneId, waveIndex, groupIndex))
        .enqueue();
      groupIndex++;
      waveIndex++;
    }
  }
}

export function loadEnemiesForAllZones(args: LoadZoneEnemiesFnArgs) {
  for (const zoneId of Object.keys(ZONES) as ZoneId[]) {
    loadZoneEnemies(zoneId, args);
  }
}
