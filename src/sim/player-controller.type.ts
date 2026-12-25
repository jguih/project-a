import type { PlayerStateCombatEffect } from './common/combat-effects.types';
import type {
  PlayerActionPayload,
  PlayerInputEvent,
} from './common/player-input.types';
import type { ResourcePool, ResourcePoolSnapshot } from './common/resource-pool';
import type { StateSnapshotCache } from './common/snapshot-cache';
import type { Queue } from './data-structure/queue.types';

export type PlayerInputQueue = Readonly<Queue<PlayerInputEvent>>;

export type PlayerStateSnapshotCache = StateSnapshotCache<PlayerStateSnapshot>;

export type PlayerState = {
  shieldThornsThreshold: ResourcePool;
  inputQueue: PlayerInputQueue;
};

export type PlayerStateSnapshot = Readonly<{
  shieldThornsThreshold: ResourcePoolSnapshot;
}>;

export type PlayerStateContext = {
  state: PlayerState;
  cache: PlayerStateSnapshotCache;
};

export type PlayerController = {
  getPlayerStateSnapshot: () => PlayerStateSnapshot;
  resetShieldThornsThreshold: () => void;
  step: (dtMs: number) => void;
  processPlayerAction: (payload: PlayerActionPayload) => void;
  reset: () => void;
  applyEffects: (effects: PlayerStateCombatEffect[]) => void;
};
