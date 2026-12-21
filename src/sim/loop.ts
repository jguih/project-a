import type {
  GameLoopController,
  GameLoopControllerParams,
  GameLoopState,
  GameLoopStateSnapshot,
} from './loop.types';

export function createGameLoopState(): GameLoopState {
  return {
    dtMs: 0,
    frameId: null,
    lastTimeMs: 0,
    running: false,
  };
}

export function getGameLoopStateSnapshot(state: GameLoopState): GameLoopStateSnapshot {
  return Object.freeze({
    dt: state.dtMs,
    lastTimeMs: state.lastTimeMs,
    running: state.running,
  } as GameLoopStateSnapshot);
}

export function createGameLoopController({
  requestFrame,
  cancelFrame,
  onTick,
}: GameLoopControllerParams): GameLoopController {
  const state = createGameLoopState();
  let hasTicked = false;

  const tick = (now: number) => {
    if (!state.running) return;

    state.dtMs = hasTicked ? now - state.lastTimeMs : 0;
    state.lastTimeMs = now;

    try {
      if (state.dtMs > 0) onTick?.(state.dtMs);
    } catch (err) {
      console.error(err);
    }

    hasTicked = true;

    console.log(state.dtMs, state.lastTimeMs);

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
