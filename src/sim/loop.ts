import type {
  GameLoopController,
  GameLoopControllerParams,
  GameLoopEvent,
  GameLoopEventListener,
  GameLoopState,
} from './loop.types';

export function createGameLoopState(): GameLoopState {
  return {
    dt: 0,
    frameId: null,
    lastTimeMs: 0,
    running: false,
  };
}

export function createGameLoopController({
  requestFrame,
  cancelFrame,
}: GameLoopControllerParams): GameLoopController {
  const state = createGameLoopState();
  let running = false;
  const listeners = new Set<GameLoopEventListener>();

  const emitEvent = (event: GameLoopEvent) => {
    for (let { event: listenerEvent, handler } of listeners) {
      if (listenerEvent !== event) continue;
      if (!handler) continue;
      handler(state);
    }
  };

  const emitFrame = () => {
    emitEvent('frame');
  };

  const tick = (now: number) => {
    if (!running) return;

    state.dt = Math.min((now - state.lastTimeMs) / 1000, 0.1);
    state.lastTimeMs = now;

    emitFrame();

    state.frameId = requestFrame(tick);
  };

  return {
    start() {
      if (running) return;
      running = true;
      state.lastTimeMs = performance.now();
      state.frameId = requestFrame(tick);
    },
    stop() {
      running = false;
      if (state.frameId) {
        cancelFrame(state.frameId);
        state.frameId = null;
      }
    },
    register(event, handler) {
      const newListener: GameLoopEventListener = {
        event,
        handler,
      };
      listeners.add(newListener);

      return () => {
        listeners.delete(newListener);
      };
    },
  };
}
