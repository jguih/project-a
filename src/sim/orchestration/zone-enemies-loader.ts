import { ZoneNotFoundError, ZONES } from '../areas/zone';
import type { Zone, ZoneId, ZoneRegistry } from '../areas/zone-region.types';
import { buildEnemyGroupFromDefinition } from '../enemy-wave-factory';
import type { EnemyWaveController } from '../enemy-wave.types';

type LoadZoneEnemiesFnArgs = {
  enemyWaveController: EnemyWaveController;
  zoneRegistry: ZoneRegistry;
};

function buildWaveId(zoneId: ZoneId, waveIndex: number) {
  return `z[${zoneId}]:i[${waveIndex}]`;
}

export function loadZoneEnemies(
  zone: ZoneId | Zone,
  { enemyWaveController, zoneRegistry }: LoadZoneEnemiesFnArgs,
) {
  const loadedZone = zone instanceof Object ? zone : zoneRegistry.getZone(zone);
  if (loadedZone === null) throw new ZoneNotFoundError(zone as string);

  const zoneId = loadedZone.id;
  let waveIndex = 0;

  for (const wave of loadedZone.enemies) {
    const waveId = buildWaveId(zoneId, waveIndex);
    let groupIndex = 0;

    if (Array.isArray(wave)) {
      const waveBuilder = enemyWaveController.buildEnemyWave(waveId, { ...loadedZone });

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
        .buildEnemyWave(waveId, { ...loadedZone })
        .group(buildEnemyGroupFromDefinition(wave, zoneId, waveIndex, groupIndex))
        .enqueue();
      groupIndex++;
      waveIndex++;
    }
  }
}

export function loadEnemiesForAllZones(args: LoadZoneEnemiesFnArgs) {
  for (const zone of ZONES) {
    loadZoneEnemies(zone, args);
  }
}
