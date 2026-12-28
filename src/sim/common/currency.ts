import type { UnlockCondition } from './unlock-condition';

type CurrencyDefinition = {
  name: string;
  description: string;
  unlockCondition: UnlockCondition;
};

export const CURRENCY = {
  shards: {
    name: 'Shards',
    description: '',
    unlockCondition: { kind: 'none' },
  },
} as const satisfies Record<string, CurrencyDefinition>;

export type CurrencyId = keyof typeof CURRENCY;
