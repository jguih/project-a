import type { UnlockCondition } from './unlock-condition';

type CurrencyMeta = {
  name: string;
  description: string;
  unlockCondition: UnlockCondition;
};

export const CURRENCY = {
  shards: {
    name: 'Shards',
    description: '',
    unlockCondition: { type: 'none' },
  },
} as const satisfies Record<string, CurrencyMeta>;

export type CurrencyId = keyof typeof CURRENCY;
