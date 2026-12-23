import type { ResourcePool, ResourcePoolSnapshot } from './common/resource-pool';

export type PlayerState = {
  shieldThornsThreshold: ResourcePool;
};

export type PlayerStateSnapshot = Readonly<{
  shieldThornsThreshold: ResourcePoolSnapshot;
}>;

// TODO: use a Queue for PlayerInput
export type PlayerInput = Readonly<{
  shieldClicks: number;
}>;

export type PlayerStateController = {
  getPlayerStateSnapshot: () => PlayerStateSnapshot;
  step: (dtMs: number, input: PlayerInput) => void;
  resetShieldThornsThreshold: () => void;
};
