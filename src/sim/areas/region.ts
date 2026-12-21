import type { Region } from './zone-region.types';

export const REGION = {
  region1: {
    name: 'Region 1',
  },
} as const satisfies Record<string, Region>;

export type RegionId = keyof typeof REGION;
