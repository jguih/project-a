import type { PlayerStateCombatEffect } from './common/combat-effects.types';
import type { PlayerCombatEvent } from './common/combat-event.types';
import type {
  PlayerActionPayload,
  PlayerInputEvent,
} from './common/player-input.types';
import type { ResourcePool, ResourcePoolSnapshot } from './common/resource-pool';
import type { Queue } from './data-structure/queue.types';

export type PlayerInputQueue = Readonly<Queue<PlayerInputEvent>>;

export type ShieldState = 'broken' | 'whole' | 'full-reflect';

export type PlayerState = {
  /** Pool of reflect charge resource that interacts with thorns damage. */
  reflectCharge: ResourcePool;
  /** Time in MS remaining for full reflect mode. */
  fullReflectTimerMs: number;
  shieldState: ShieldState;
  /** Time in `ms` remaining for the broken state. `0` when not broken. */
  brokenStateTimerMs: number;
  inputQueue: PlayerInputQueue;
};

export type PlayerStateSnapshot = Readonly<{
  fullReflectTimerMs: number;
  reflectCharge: ResourcePoolSnapshot;
  shieldState: ShieldState;
  brokenStateTimerMs: number;
}>;

export type PlayerController = {
  getPlayerStateSnapshot: () => PlayerStateSnapshot;
  resetReflectCharge: () => void;
  step: (dtMs: number) => { events: PlayerCombatEvent[] };
  processPlayerAction: (payload: PlayerActionPayload) => void;
  reset: () => void;
  applyEffects: (effects: PlayerStateCombatEffect[]) => void;
};
