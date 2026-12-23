import { ZoneNotFoundError } from '../areas/zone';
import type { ZoneId, ZoneRegistry } from '../areas/zone-region.types';
import { buildEnemyGroupFromDefinition } from '../enemy-wave-factory';
import type { EnemyGroupDefinition, EnemyWaveController } from '../enemy-wave.types';

type LoadZoneEnemiesFnArgs = {
  enemyWaveController: EnemyWaveController;
  zoneRegistry: ZoneRegistry;
};

function buildWaveId(zoneId: ZoneId, waveIndex: number) {
  return `z[${zoneId}]:i[${waveIndex}]`;
}

export function loadZoneEnemies(
  zoneId: ZoneId,
  { enemyWaveController, zoneRegistry }: LoadZoneEnemiesFnArgs,
) {
  const zone = zoneRegistry.getZone(zoneId);
  if (zone === null) throw new ZoneNotFoundError(zoneId);

  loadEnemyWave(zoneId, zone.enemies, { enemyWaveController });
}

 function loadEnemyWave(
  zoneId: ZoneId,
  groups: Array<EnemyGroupDefinition | Array<EnemyGroupDefinition>>,
  { enemyWaveController }: { enemyWaveController: EnemyWaveController },
) {
  let waveIndex = 0;

  for (const wave of groups) {
    const waveId = buildWaveId(zoneId, waveIndex);
    let groupIndex = 0;

    if (Array.isArray(wave)) {
      const waveBuilder = enemyWaveController.buildEnemyWave(waveId);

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
        .buildEnemyWave(waveId)
        .group(buildEnemyGroupFromDefinition(wave, zoneId, waveIndex, groupIndex))
        .enqueue();
      groupIndex++;
      waveIndex++;
    }
  }
}
