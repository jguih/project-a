import type { UpgradeController } from './upgrade.types';

export function createUpgradeController(): UpgradeController {
  return {
    commitTier: () => {
      throw new Error('Not Implemented');
    },
    getNextTier: () => {
      throw new Error('Not Implemented');
    },
    getBoughtTier: () => {
      throw new Error('Not Implemented');
    },
  };
}
