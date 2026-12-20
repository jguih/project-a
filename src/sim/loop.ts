import type {
  GameLoopController,
  GameLoopControllerParams,
  GameLoopState,
  GameLoopStateSnapshot,
} from './loop.types';

export function createGameLoopState(): GameLoopState {
  return {
    dt: 0,
    frameId: null,
    lastTimeMs: 0,
    running: false,
  };
}

export function getGameLoopStateSnapshot(state: GameLoopState): GameLoopStateSnapshot {
  return Object.freeze({
    dt: state.dt,
    lastTimeMs: state.lastTimeMs,
    running: state.running,
  } as GameLoopStateSnapshot);
}

export function createGameLoopController({
  requestFrame,
  cancelFrame,
  eventBus,
}: GameLoopControllerParams): GameLoopController {
  const state = createGameLoopState();
  let hasTicked = false;

  const tick = (now: number) => {
    if (!state.running) return;

    state.dt = hasTicked ? Math.min((now - state.lastTimeMs) / 1000, 0.1) : 0;
    state.lastTimeMs = now;
    hasTicked = true;

    try {
      eventBus.emit({ name: 'loop:tick', payload: getGameLoopStateSnapshot(state) });
    } catch (err) {
      console.error(err);
    }

    state.frameId = requestFrame(tick);
  };

  return {
    start() {
      if (state.running) return;
      state.running = true;
      hasTicked = false;
      state.frameId = requestFrame(tick);
    },
    stop() {
      state.running = false;
      if (state.frameId) {
        cancelFrame(state.frameId);
        state.frameId = null;
      }
    },
  };
}
