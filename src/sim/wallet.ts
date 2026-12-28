import type { WalletController } from './wallet.types';

export function createWalletController(): WalletController {
  return {
    add: () => {
      throw new Error('Not Implemented');
    },
    canAfford: () => {
      throw new Error('Not Implemented');
    },
    getWalletStateSnapshot: () => {
      throw new Error('Not Implemented');
    },
    remove: () => {
      throw new Error('Not Implemented');
    },
    applyCurrencyRewards: () => {
      throw new Error('Not Implemented');
    },
  };
}
