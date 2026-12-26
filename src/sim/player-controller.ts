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

const PLAYER_STATE_CONFIG = {
  chargePerClick: 1,
  fullReflectModeDurationMs: 3000,
  brokenStateDurationMs: 6000,
} as const;

function resetShieldCharges(state: PlayerState) {
  state.reflectCharge.sub(state.reflectCharge.value);
}

const isInFullReflectMode = (state: PlayerState) =>
  state.fullReflectTimerMs > 0 && state.shieldState === 'full-reflect';

function shouldActiveFullReflectMode(state: PlayerState) {
  return (
    state.reflectCharge.value === state.reflectCharge.maxValue &&
    state.shieldState === 'whole'
  );
}

function shouldDeactivateFullReflectMode(state: PlayerState) {
  return state.shieldState === 'full-reflect' && state.fullReflectTimerMs <= 0;
}

function activateFullReflectMode(state: PlayerState) {
  state.fullReflectTimerMs = PLAYER_STATE_CONFIG.fullReflectModeDurationMs;
  state.shieldState = 'full-reflect';
}

function deactivateFullReflectMode(state: PlayerState) {
  state.fullReflectTimerMs = 0;
  state.shieldState = 'whole';
  resetShieldCharges(state);
}

function breakShield(state: PlayerState) {
  state.shieldState = 'broken';
  state.brokenStateTimerMs = PLAYER_STATE_CONFIG.brokenStateDurationMs;
  resetShieldCharges(state);
}

function recoverShield(state: PlayerState) {
  state.shieldState = 'whole';
  state.brokenStateTimerMs = 0;
}

function shouldRecoverShield(state: PlayerState): boolean {
  return state.shieldState === 'broken' && state.brokenStateTimerMs <= 0;
}

// #endregion

function createPlayerState(): PlayerState {
  return {
    reflectCharge: createResourcePool({ init: { value: 0, maxValue: 25 } }),
    fullReflectTimerMs: 0,
    fullReflectAccMs: 0,
    shieldState: 'whole',
    brokenStateTimerMs: 0,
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
    ...state,
    reflectCharge: state.reflectCharge.getSnapshot(),
  };

  return cache.snapshot;
}

function handlePlayerInputEvent(
  event: PlayerInputEvent,
  { cache, state }: PlayerStateContext,
): void {
  if (event.action === 'click-on-shield') {
    state.reflectCharge.add(PLAYER_STATE_CONFIG.chargePerClick);
    cache.invalidate();
  }
}

function handleShieldStateTransitions(
  dtMs: number,
  { cache, state }: PlayerStateContext,
) {
  if (state.shieldState === 'broken') {
    state.brokenStateTimerMs = Math.max(0, state.brokenStateTimerMs - dtMs);
    cache.invalidate();

    if (shouldRecoverShield(state)) {
      recoverShield(state);
      cache.invalidate();
      return;
    }
  }

  if (shouldDeactivateFullReflectMode(state)) {
    deactivateFullReflectMode(state);
    cache.invalidate();
    return;
  }

  if (shouldActiveFullReflectMode(state)) {
    activateFullReflectMode(state);
    cache.invalidate();
    return;
  }

  if (!isInFullReflectMode(state)) return;

  state.fullReflectTimerMs = Math.max(0, state.fullReflectTimerMs - dtMs);
  state.fullReflectAccMs += dtMs;

  if (state.fullReflectAccMs < 100) return;

  state.fullReflectAccMs = 0;
  cache.invalidate();
}

function step(dtMs: number, ctx: PlayerStateContext): void {
  const { state } = ctx;

  handleShieldStateTransitions(dtMs, ctx);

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
      continue;
    }

    if (effect.kind === 'break-shield') {
      breakShield(state);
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
