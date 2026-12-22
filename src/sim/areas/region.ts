import type { Region } from './zone-region.types';

export const REGIONS = [
  {
    id: 'region1',
    name: 'Region 1',
  },
] as const satisfies Array<Region>;
