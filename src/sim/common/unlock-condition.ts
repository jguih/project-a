import type { ZoneId } from '../areas/zone';

export type UnlockCondition =
  | {
      kind: 'none';
    }
  | { kind: 'zone-reached'; zoneId: ZoneId };
