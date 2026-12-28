import type { CurrencyId } from './common/currency';

export type WalletState = {
  balances: Record<CurrencyId, number>;
};

export type WalletStateSnapshot = Readonly<Record<CurrencyId, number>>;

export type CurrencyPrice = Readonly<{
  currencyId: CurrencyId;
  amount: number;
}>;

export type CurrencyReward = Readonly<{
  currencyId: CurrencyId;
  amount: number;
}>;

export type WalletController = {
  /** Adds funds and returns the actual amount added. */
  add: (currencyId: CurrencyId, amount: number) => number;
  /** Atomically removes funds if affordable; returns `true` if deducted. */
  remove: (currencyId: CurrencyId, amount: number) => boolean;
  /** Returns `true` when current balance covers `price` (and amount is valid). */
  canAfford: (price: CurrencyPrice) => boolean;
  /** Returns an isolated snapshot of current balances for every currency. */
  getWalletStateSnapshot: () => WalletStateSnapshot;
  applyCurrencyRewards: (rewards: Array<CurrencyReward>) => void;
};
