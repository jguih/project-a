import type {
  GameLoopContext,
  GameLoopController,
  GameLoopControllerParams,
  GameLoopEvent,
  GameLoopEventListener,
} from './loop.types';

export function createGameLoopController(
  params: GameLoopControllerParams = {
    requestFrame: requestAnimationFrame,
    cancelFrame: cancelAnimationFrame,
  },
): GameLoopController {
  const requestFrame = params.requestFrame ?? requestAnimationFrame;
  const cancelFrame = params.cancelFrame ?? cancelAnimationFrame;

  let lastTime = 0;
  let frameId: number | null = null;
  let running = false;
  const listeners = new Set<GameLoopEventListener>();

  const emitEvent = (ctx: GameLoopContext, event: GameLoopEvent) => {
    for (let { event: listenerEvent, handler } of listeners) {
      if (listenerEvent !== event) continue;
      if (!handler) continue;
      handler(ctx);
    }
  };

  const emitFrame = (ctx: GameLoopContext) => {
    emitEvent(ctx, 'frame');
  };

  const tick = (now: number) => {
    if (!running) return;

    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    emitFrame({ dt, lastTime, frameId });

    frameId = requestFrame(tick);
  };

  return {
    start() {
      if (running) return;
      running = true;
      lastTime = performance.now();
      frameId = requestFrame(tick);
    },
    stop() {
      running = false;
      if (frameId) {
        cancelFrame(frameId);
        frameId = null;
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
