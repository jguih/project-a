import type { PlayerStateCombatEffect } from './common/combat-effects.types';
import type {
  PlayerActionPayload,
  PlayerInputEvent,
} from './common/player-input.types';
import { createResourcePool } from './common/resource-pool';
import { createSnapshotCache } from './common/snapshot-cache';
import { buildQueue } from './data-structure/queue';
import type {
  PlayerController,
  PlayerState,
  PlayerStateContext,
  PlayerStateSnapshot,
  PlayerStateSnapshotCache,
} from './player-controller.type';

function createPlayerState(): PlayerState {
  return {
    shieldThornsThreshold: createResourcePool({ init: { value: 0, maxValue: 25 } }),
    inputQueue: buildQueue(),
  };
}

function resetPlayerState(state: PlayerState): void {
  state.shieldThornsThreshold = createResourcePool({
    init: { value: 0, maxValue: 25 },
  });
  state.inputQueue = buildQueue();
}

function getPlayerStateSnapshot({
  cache,
  state,
}: PlayerStateContext): PlayerStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = {
    shieldThornsThreshold: state.shieldThornsThreshold.getSnapshot(),
  };
  return cache.snapshot;
}

function handlePlayerInputEvent(
  event: PlayerInputEvent,
  { cache, state }: PlayerStateContext,
): void {
  if (event.action === 'click-on-shield') {
    state.shieldThornsThreshold.add(1);
    cache.invalidate();
  }
}

function step(dtMs: number, ctx: PlayerStateContext): void {
  const { state } = ctx;
  if (state.inputQueue.isEmpty()) return;

  for (
    let event = state.inputQueue.dequeue();
    event !== null;
    event = state.inputQueue.dequeue()
  ) {
    if (!event) continue;
    handlePlayerInputEvent(event, ctx);
  }
}

function resetShieldThornsThreshold({ cache, state }: PlayerStateContext): void {
  state.shieldThornsThreshold.sub(state.shieldThornsThreshold.value);
  cache.invalidate();
}

let actionSeq = 0;
const getNextActionSeq = () => actionSeq++;

function buildPlayerInputEvent(payload: PlayerActionPayload): PlayerInputEvent {
  return {
    action: payload.action,
    receivedAt: performance.now(),
    seq: getNextActionSeq(),
  };
}

function processPlayerAction(
  payload: PlayerActionPayload,
  { state }: PlayerStateContext,
): void {
  state.inputQueue.enqueue(buildPlayerInputEvent(payload));
}

function applyEffects(
  effects: PlayerStateCombatEffect[],
  { cache, state }: PlayerStateContext,
): void {
  for (const effect of effects) {
    if (effect.kind === 'drain-threshold') {
      state.shieldThornsThreshold.sub(effect.amount);
      cache.invalidate();
    }
  }
}

export function createPlayerController(): PlayerController {
  const state = createPlayerState();
  const cache: PlayerStateSnapshotCache = createSnapshotCache();
  const ctx: PlayerStateContext = {
    state,
    cache,
  };

  return {
    getPlayerStateSnapshot: () => getPlayerStateSnapshot(ctx),
    resetShieldThornsThreshold: () => resetShieldThornsThreshold(ctx),
    step: (dtMs) => step(dtMs, ctx),
    processPlayerAction: (payload) => processPlayerAction(payload, ctx),
    reset: () => resetPlayerState(state),
    applyEffects: (effects) => applyEffects(effects, ctx),
  };
}
