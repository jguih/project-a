import type { PlayerAttributesGetter } from './common/player-attributes';
import type {
  PlayerActionPayload,
  PlayerInputEvent,
} from './common/player-input.types';
import type { ResourcePool, ResourcePoolSnapshot } from './common/resource-pool';
import type { Queue } from './data-structure/queue.types';

// #region Combat Event and Effect

export type PlayerCombatEvent = Readonly<{ kind: 'shield-recovered' }>;

export type PlayerStateCombatEffect =
  | Readonly<{ kind: 'drain-reflect-charge'; amount: number }>
  | Readonly<{ kind: 'break-shield' }>;

// #endregion

export type PlayerInputQueue = Readonly<Queue<PlayerInputEvent>>;

export type ShieldState = 'broken' | 'whole' | 'full-reflect';

export type PlayerState = {
  /** Pool of shield charge resource that improves thorns damage. */
  shieldCharge: ResourcePool;
  /** Time in MS remaining for full reflect mode. */
  fullReflectTimerMs: number;
  shieldState: ShieldState;
  /** Time in `ms` remaining for the broken state. `0` when not broken. */
  brokenStateTimerMs: number;
  inputQueue: PlayerInputQueue;
  drainShieldChargeCooldownMs: number;
  passiveShieldChargeCooldownMs: number;
};

export type PlayerStateSnapshot = Readonly<{
  fullReflectTimerMs: number;
  shieldCharge: ResourcePoolSnapshot;
  shieldState: ShieldState;
  brokenStateTimerMs: number;
}>;

export type PlayerControllerParams = {
  getPlayerAttributes: PlayerAttributesGetter;
};

export type PlayerController = {
  getPlayerStateSnapshot: () => PlayerStateSnapshot;
  resetReflectCharge: () => void;
  step: (dtMs: number) => { events: PlayerCombatEvent[] };
  processPlayerAction: (payload: PlayerActionPayload) => void;
  reset: () => void;
  applyEffects: (effects: PlayerStateCombatEffect[]) => void;
};
