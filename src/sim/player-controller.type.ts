import type { ResourcePool, ResourcePoolSnapshot } from './common/resource-pool';
import type { StateSnapshotCache } from './common/snapshot-cache';
import type { Queue } from './data-structure/queue.types';
import type { PlayerInputEvent } from './player-input.types';

export type PlayerInputQueue = Readonly<Queue<PlayerInputEvent>>;

export type PlayerStateSnapshotCache = StateSnapshotCache<PlayerStateSnapshot>;

export type PlayerState = {
  shieldThornsThreshold: ResourcePool;
  inputQueue: PlayerInputQueue;
};

export type PlayerStateSnapshot = Readonly<{
  shieldThornsThreshold: ResourcePoolSnapshot;
}>;

export type PlayerStateController = {
  getPlayerStateSnapshot: () => PlayerStateSnapshot;
  resetShieldThornsThreshold: () => void;
  step: (dtMs: number) => void;
};
