import type { EventBus } from './orchestration/event-bus.types';

// #region Loop State

/**
 * Timing and frame metadata passed to game loop event handlers on each tick.
 */
export interface GameLoopState {
  /** Clamped elapsed time since the previous frame, in **seconds**. */
  dt: number;
  /** Timestamp (in milliseconds) of the previous frame. */
  lastTimeMs: number;
  /** Active animation frame handle, or `null` when no frame is scheduled. */
  frameId: number | null;
  /** When `true`, the game loop is active and running. */
  running: boolean;
}

export interface GameLoopStateSnapshot extends Readonly<{
  dt: number;
  lastTimeMs: number;
  running: boolean;
}> {}

// #endregion

// #region Frame Scheduling

/**
 * Optional configuration for {@link GameLoopController}.
 */
export interface GameLoopControllerParams {
  /** Custom animation frame requester (defaults to `globalThis.requestAnimationFrame`). */
  requestFrame: (cb: (now: number) => void) => number;
  /** Custom animation frame canceller (defaults to `globalThis.cancelAnimationFrame`). */
  cancelFrame: (frameId: number) => void;
  eventBus: EventBus;
}

// #endregion

/**
 * Public interface for controlling the game loop lifecycle and subscribing to frame events.
 */
export interface GameLoopController {
  /** Starts the loop and schedules the initial frame if not already running. */
  start: () => void;
  /** Stops the loop and cancels any pending animation frame. */
  stop: () => void;
}
