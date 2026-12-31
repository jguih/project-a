import { CURRENCY, type CurrencyId } from './common/currency';
import type {
  CurrencyPrice,
  CurrencyReward,
  WalletController,
  WalletState,
  WalletStateSnapshot,
} from './wallet.types';

function createWalletState(): WalletState {
  const balances = {} as Record<CurrencyId, number>;

  for (const id of Object.keys(CURRENCY) as CurrencyId[]) {
    balances[id] = 0;
  }

  return { balances };
}

function isValidAmount(amount: number, includeZero: boolean = false): boolean {
  return Number.isFinite(amount) && (includeZero ? amount >= 0 : amount > 0);
}

function addFunds(currencyId: CurrencyId, amount: number, state: WalletState): number {
  if (!isValidAmount(amount)) return 0;

  state.balances[currencyId] += amount;
  return amount;
}

function canAffordPrice(price: CurrencyPrice, state: WalletState): boolean {
  if (!isValidAmount(price.amount)) return false;
  return state.balances[price.currencyId] >= price.amount;
}

function removeFunds(
  currencyId: CurrencyId,
  amount: number,
  state: WalletState,
): boolean {
  if (!isValidAmount(amount)) return false;
  if (!canAffordPrice({ currencyId, amount }, state)) return false;

  state.balances[currencyId] -= amount;
  return true;
}

function getWalletStateSnapshot(state: WalletState): WalletStateSnapshot {
  return { ...state.balances };
}

function applyCurrencyRewards(rewards: CurrencyReward[], state: WalletState) {
  for (const reward of rewards) {
    if (!isValidAmount(reward.amount)) continue;

    addFunds(reward.currencyId, reward.amount, state);
  }
}

export function createWalletController(): WalletController {
  const state = createWalletState();

  return {
    add: (currencyId, amount) => addFunds(currencyId, amount, state),
    canAfford: (price) => canAffordPrice(price, state),
    getWalletStateSnapshot: () => getWalletStateSnapshot(state),
    remove: (currencyId, amount) => removeFunds(currencyId, amount, state),
    applyCurrencyRewards: (rewards) => applyCurrencyRewards(rewards, state),
  };
}
