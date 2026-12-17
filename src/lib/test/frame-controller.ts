import { vi } from 'vitest';

type FrameCallback = (now: number) => void;

export function createTestFrameController() {
  const queue: Array<{ id: number; cb: FrameCallback }> = [];
  let nextId = 1;

  const requestFrame = vi.fn((cb: FrameCallback) => {
    const id = nextId++;
    queue.push({ id, cb });
    return id;
  });

  const cancelFrame = vi.fn((id: number) => {
    const idx = queue.findIndex((item) => item.id === id);
    if (idx !== -1) {
      queue.splice(idx, 1);
    }
  });

  function stepFrame(now: number) {
    const next = queue.shift();
    if (!next) {
      throw new Error('No pending animation frame in queue');
    }
    next.cb(now);
  }

  return {
    requestFrame,
    cancelFrame,
    stepFrame,
    pendingCount: () => queue.length,
  };
}
