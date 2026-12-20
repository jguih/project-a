// #region Loop State & Handlers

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

/**
 * Callback invoked when a game loop event fires.
 */
export type GenericHandler = (state: GameLoopState) => void;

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
}

// #endregion

// #region Events & Listeners

/**
 * Cleanup function returned when registering an event listener.
 */
export type UnregisterListenerFn = () => void;

/**
 * Map of supported game loop event names to their handler.
 */
export type GameLoopEventMap = {
  frame: GenericHandler;
};

export type GameLoopEvent = keyof GameLoopEventMap;

/**
 * Handler type corresponding to a specific {@link GameLoopEvent}.
 */
export type GameLoopEventHandler<E extends GameLoopEvent = GameLoopEvent> =
  GameLoopEventMap[E];

/**
 * Internal record pairing a loop event with a registered handler.
 */
export type GameLoopEventListener = {
  event: GameLoopEvent;
  handler: GameLoopEventHandler;
};

/**
 * Registers a listener for a {@link GameLoopEvent} and returns a function to unregister it.
 */
export type RegisterListenerFn = <E extends GameLoopEvent>(
  event: E,
  handler: GameLoopEventHandler<E>,
) => UnregisterListenerFn;

// #endregion

/**
 * Public interface for controlling the game loop lifecycle and subscribing to frame events.
 */
export interface GameLoopController {
  /** Starts the loop and schedules the initial frame if not already running. */
  start: () => void;
  /** Stops the loop and cancels any pending animation frame. */
  stop: () => void;
  /** Subscribes a handler to a loop event and returns an unregister callback. */
  register: RegisterListenerFn;
}
