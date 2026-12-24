import { createResourcePool } from './common/resource-pool';
import { createSnapshotCache } from './common/snapshot-cache';
import { buildQueue } from './data-structure/queue';
import type {
  PlayerState,
  PlayerStateController,
  PlayerStateSnapshot,
  PlayerStateSnapshotCache,
} from './player-controller.type';
import type { PlayerInputEvent } from './player-input.types';

function createPlayerState(): PlayerState {
  return {
    shieldThornsThreshold: createResourcePool({ init: { value: 0, maxValue: 25 } }),
    inputQueue: buildQueue(),
  };
}

function getPlayerStateSnapshot(
  state: PlayerState,
  cache: PlayerStateSnapshotCache,
): PlayerStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = {
    shieldThornsThreshold: state.shieldThornsThreshold.getSnapshot(),
  };
  return cache.snapshot;
}

function handlePlayerInputEvent(
  state: PlayerState,
  cache: PlayerStateSnapshotCache,
  event: PlayerInputEvent,
): void {
  if (event.action === 'click-on-shield') {
    state.shieldThornsThreshold.add(1);
    cache.invalidate();
  }
}

function step(state: PlayerState, cache: PlayerStateSnapshotCache, dtMs: number): void {
  if (state.inputQueue.isEmpty()) return;

  for (
    let event = state.inputQueue.dequeue();
    event !== null;
    event = state.inputQueue.dequeue()
  ) {
    if (!event) continue;
    handlePlayerInputEvent(state, cache, event);
  }
}

function resetShieldThornsThreshold(
  state: PlayerState,
  cache: PlayerStateSnapshotCache,
): void {
  state.shieldThornsThreshold.sub(state.shieldThornsThreshold.value);
  cache.invalidate();
}

export function createPlayerStateController(): PlayerStateController {
  const state = createPlayerState();
  const cache: PlayerStateSnapshotCache = createSnapshotCache();

  return {
    getPlayerStateSnapshot: () => getPlayerStateSnapshot(state, cache),
    resetShieldThornsThreshold: () => resetShieldThornsThreshold(state, cache),
    step: (dtMs) => step(state, cache, dtMs),
  };
}
