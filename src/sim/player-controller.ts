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

// #region Rules

const REFLECT_CHARGE_TUNING = {
  chargePerClick: 1,
  fullReflectModeDurationMs: 3000,
} as const;

const isInFullReflectMode = (state: PlayerState) =>
  state.fullReflectTimerMs > 0 && state.fullReflectModeActive;

function shouldActiveFullReflectMode(state: PlayerState) {
  return (
    state.reflectCharge.value === state.reflectCharge.maxValue &&
    !isInFullReflectMode(state)
  );
}

function shouldDeactivateFullReflectMode(state: PlayerState) {
  return state.fullReflectModeActive && state.fullReflectTimerMs <= 0;
}

function activateFullReflectMode(state: PlayerState) {
  state.fullReflectTimerMs += REFLECT_CHARGE_TUNING.fullReflectModeDurationMs;
  state.fullReflectModeActive = true;
}

function deactivateFullReflectMode(state: PlayerState) {
  state.fullReflectTimerMs = 0;
  state.fullReflectModeActive = false;
  state.reflectCharge.sub(state.reflectCharge.value);
}

// #endregion

function createPlayerState(): PlayerState {
  return {
    reflectCharge: createResourcePool({ init: { value: 0, maxValue: 25 } }),
    fullReflectTimerMs: 0,
    fullReflectAccMs: 0,
    fullReflectModeActive: false,
    inputQueue: buildQueue(),
  };
}

function resetPlayerState(state: PlayerState): void {
  state.reflectCharge = createResourcePool({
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
    fullReflectTimerMs: state.fullReflectTimerMs,
    fullReflectModeActive: state.fullReflectModeActive,
    reflectCharge: state.reflectCharge.getSnapshot(),
  };

  return cache.snapshot;
}

function handlePlayerInputEvent(
  event: PlayerInputEvent,
  { cache, state }: PlayerStateContext,
): void {
  if (event.action === 'click-on-shield') {
    state.reflectCharge.add(REFLECT_CHARGE_TUNING.chargePerClick);
    cache.invalidate();
  }
}

function step(dtMs: number, ctx: PlayerStateContext): void {
  const { state, cache } = ctx;

  if (shouldDeactivateFullReflectMode(state)) {
    deactivateFullReflectMode(state);
    cache.invalidate();
  } else if (shouldActiveFullReflectMode(state)) {
    activateFullReflectMode(state);
    cache.invalidate();
  } else if (isInFullReflectMode(state)) {
    state.fullReflectTimerMs = Math.max(0, state.fullReflectTimerMs - dtMs);
    state.fullReflectAccMs += dtMs;

    if (state.fullReflectAccMs >= 100) {
      state.fullReflectAccMs = 0;
      cache.invalidate();
    }
  }

  for (
    let event = state.inputQueue.dequeue();
    event !== null;
    event = state.inputQueue.dequeue()
  ) {
    if (!isInFullReflectMode(state)) {
      handlePlayerInputEvent(event, ctx);
    }
  }
}

function resetReflectCharge({ cache, state }: PlayerStateContext): void {
  state.reflectCharge.sub(state.reflectCharge.value);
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
  if (effects.length === 0) return;

  let changed = false;

  for (const effect of effects) {
    if (effect.kind === 'drain-reflect-charge' && !isInFullReflectMode(state)) {
      state.reflectCharge.sub(effect.amount);
      changed = true;
    }
  }

  if (changed) cache.invalidate();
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
    resetReflectCharge: () => resetReflectCharge(ctx),
    step: (dtMs) => step(dtMs, ctx),
    processPlayerAction: (payload) => processPlayerAction(payload, ctx),
    reset: () => resetPlayerState(state),
    applyEffects: (effects) => applyEffects(effects, ctx),
  };
}
