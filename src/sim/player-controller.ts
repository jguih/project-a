import type { PlayerStateCombatEffect } from './common/combat-effects.types';
import type { PlayerCombatEvent } from './common/combat-event.types';
import type { PlayerActionPayload } from './common/player-input.types';
import { createResourcePool } from './common/resource-pool';
import { buildQueue } from './data-structure/queue';
import type {
  PlayerController,
  PlayerState,
  PlayerStateSnapshot,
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

function breakShield(state: PlayerState) {
  state.shieldState = 'broken';
  state.brokenStateTimerMs = PLAYER_STATE_CONFIG.brokenStateDurationMs;
  state.fullReflectTimerMs = 0;
  resetShieldCharges(state);
}

function stepBrokenShield(state: PlayerState, dtMs: number): PlayerCombatEvent | null {
  state.brokenStateTimerMs = Math.max(0, state.brokenStateTimerMs - dtMs);

  if (state.brokenStateTimerMs <= 0) {
    state.shieldState = 'whole';
    state.brokenStateTimerMs = 0;
    return { kind: 'shield-recovered' };
  }

  return null;
}

function stepFullReflectShield(state: PlayerState, dtMs: number): void {
  state.fullReflectTimerMs = Math.max(0, state.fullReflectTimerMs - dtMs);

  if (state.fullReflectTimerMs <= 0) {
    state.shieldState = 'whole';
    state.fullReflectTimerMs = 0;
    resetShieldCharges(state);
  }
}

function stepWholeShield(state: PlayerState): void {
  if (state.reflectCharge.value < state.reflectCharge.maxValue) return;

  state.shieldState = 'full-reflect';
  state.fullReflectTimerMs = PLAYER_STATE_CONFIG.fullReflectModeDurationMs;
}

function handleShieldStateTransitions(
  dtMs: number,
  state: PlayerState,
): PlayerCombatEvent | null {
  switch (state.shieldState) {
    case 'broken':
      return stepBrokenShield(state, dtMs);
    case 'full-reflect':
      stepFullReflectShield(state, dtMs);
      return null;
    case 'whole':
      stepWholeShield(state);
      return null;
  }
}
// #endregion

function createPlayerState(): PlayerState {
  return {
    reflectCharge: createResourcePool({ init: { value: 0, maxValue: 25 } }),
    fullReflectTimerMs: 0,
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
  state.shieldState = 'whole';
  state.brokenStateTimerMs = 0;
  state.fullReflectTimerMs = 0;
}

function getPlayerStateSnapshot(state: PlayerState): PlayerStateSnapshot {
  return {
    ...state,
    reflectCharge: state.reflectCharge.getSnapshot(),
  };
}

function step(dtMs: number, state: PlayerState): { events: PlayerCombatEvent[] } {
  const events: PlayerCombatEvent[] = [];

  const newEvent = handleShieldStateTransitions(dtMs, state);
  if (newEvent) events.push(newEvent);

  for (
    let event = state.inputQueue.dequeue();
    event !== null;
    event = state.inputQueue.dequeue()
  ) {
    if (state.shieldState !== 'whole') continue;

    if (event.action === 'click-on-shield') {
      state.reflectCharge.add(PLAYER_STATE_CONFIG.chargePerClick);
    }
  }

  return { events };
}

let actionSeq = 0;

function processPlayerAction(payload: PlayerActionPayload, state: PlayerState): void {
  state.inputQueue.enqueue({
    action: payload.action,
    receivedAt: performance.now(),
    seq: actionSeq++,
  });
}

function applyEffects(effects: PlayerStateCombatEffect[], state: PlayerState): void {
  if (effects.length === 0) return;

  for (const effect of effects) {
    if (effect.kind === 'drain-reflect-charge' && !isInFullReflectMode(state)) {
      state.reflectCharge.sub(effect.amount);
      continue;
    }

    if (effect.kind === 'break-shield' && state.shieldState !== 'broken') {
      breakShield(state);
    }
  }
}

export function createPlayerController(): PlayerController {
  const state = createPlayerState();

  return {
    getPlayerStateSnapshot: () => getPlayerStateSnapshot(state),
    resetReflectCharge: () => resetShieldCharges(state),
    step: (dtMs) => step(dtMs, state),
    processPlayerAction: (payload) => processPlayerAction(payload, state),
    reset: () => resetPlayerState(state),
    applyEffects: (effects) => applyEffects(effects, state),
  };
}
