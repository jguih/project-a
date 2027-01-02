import type { PlayerAttributes } from './common/player-attributes';
import type { PlayerActionPayload } from './common/player-input.types';
import { createResourcePool } from './common/resource-pool';
import { buildQueue } from './data-structure/queue';
import type {
  PlayerCombatEvent,
  PlayerController,
  PlayerControllerParams,
  PlayerState,
  PlayerStateCombatEffect,
  PlayerStateSnapshot,
} from './player-controller.type';

type PlayerStateContext = {
  state: PlayerState;
  playerAttributes: PlayerAttributes;
};

// #region Rules

const PLAYER_STATE_CONFIG = {
  /** Amount of time to wait before another charge can be drained */
  drainShieldChargeCooldownMs: 1000,
  passiveShieldChargeCooldownMs: 1000,
} as const;

function resetShieldCharges(state: PlayerState) {
  state.shieldCharge.sub(state.shieldCharge.value);
}

function resetCooldowns(state: PlayerState) {
  state.drainShieldChargeCooldownMs = PLAYER_STATE_CONFIG.drainShieldChargeCooldownMs;
  state.passiveShieldChargeCooldownMs =
    PLAYER_STATE_CONFIG.passiveShieldChargeCooldownMs;
}

const isInFullReflectMode = (state: PlayerState) =>
  state.fullReflectTimerMs > 0 && state.shieldState === 'full-reflect';

function breakShield({ state, playerAttributes }: PlayerStateContext) {
  state.shieldState = 'broken';
  state.brokenStateTimerMs = playerAttributes.brokenStateDurationMs;
  state.fullReflectTimerMs = 0;
  resetShieldCharges(state);
}

function stepBrokenShield(state: PlayerState, dtMs: number): PlayerCombatEvent | null {
  state.brokenStateTimerMs = Math.max(0, state.brokenStateTimerMs - dtMs);

  if (state.brokenStateTimerMs <= 0) {
    state.shieldState = 'whole';
    state.brokenStateTimerMs = 0;
    resetCooldowns(state);
    return { kind: 'shield-recovered' };
  }

  return null;
}

function stepFullReflectShield(state: PlayerState, dtMs: number): void {
  state.fullReflectTimerMs = Math.max(0, state.fullReflectTimerMs - dtMs);

  if (state.fullReflectTimerMs <= 0) {
    state.shieldState = 'whole';
    state.fullReflectTimerMs = 0;
    resetCooldowns(state);
    resetShieldCharges(state);
  }
}

function stepWholeShield(
  dtMs: number,
  { state, playerAttributes }: PlayerStateContext,
): void {
  if (state.drainShieldChargeCooldownMs > 0) {
    state.drainShieldChargeCooldownMs = Math.max(
      0,
      state.drainShieldChargeCooldownMs - dtMs,
    );
  }

  if (state.passiveShieldChargeCooldownMs > 0) {
    state.passiveShieldChargeCooldownMs = Math.max(
      0,
      state.passiveShieldChargeCooldownMs - dtMs,
    );
  } else {
    state.shieldCharge.add(playerAttributes.passiveShieldChargeGain);
    state.passiveShieldChargeCooldownMs =
      PLAYER_STATE_CONFIG.passiveShieldChargeCooldownMs;
  }

  if (state.shieldCharge.value < state.shieldCharge.maxValue) return;

  state.shieldState = 'full-reflect';
  state.fullReflectTimerMs = playerAttributes.fullReflectModeDurationMs;
}

function handleShieldStateTransitions(
  dtMs: number,
  ctx: PlayerStateContext,
): PlayerCombatEvent | null {
  const { state } = ctx;

  switch (state.shieldState) {
    case 'broken':
      return stepBrokenShield(state, dtMs);
    case 'full-reflect':
      stepFullReflectShield(state, dtMs);
      return null;
    case 'whole':
      stepWholeShield(dtMs, ctx);
      return null;
  }
}
// #endregion

function createPlayerState(): PlayerState {
  return {
    shieldCharge: createResourcePool({ init: { value: 0, maxValue: 25 } }),
    fullReflectTimerMs: 0,
    shieldState: 'whole',
    brokenStateTimerMs: 0,
    inputQueue: buildQueue(),
    drainShieldChargeCooldownMs: 0,
    passiveShieldChargeCooldownMs: 0,
  };
}

function resetPlayerState(state: PlayerState): void {
  state.shieldCharge = createResourcePool({
    init: { value: 0, maxValue: 25 },
  });
  state.inputQueue = buildQueue();
  state.shieldState = 'whole';
  state.brokenStateTimerMs = 0;
  state.fullReflectTimerMs = 0;
  resetCooldowns(state);
}

function getPlayerStateSnapshot(state: PlayerState): PlayerStateSnapshot {
  return {
    ...state,
    shieldCharge: state.shieldCharge.getSnapshot(),
  };
}

function step(dtMs: number, ctx: PlayerStateContext): { events: PlayerCombatEvent[] } {
  const { state, playerAttributes } = ctx;
  const events: PlayerCombatEvent[] = [];

  const newEvent = handleShieldStateTransitions(dtMs, ctx);
  if (newEvent) events.push(newEvent);

  for (
    let event = state.inputQueue.dequeue();
    event !== null;
    event = state.inputQueue.dequeue()
  ) {
    if (state.shieldState !== 'whole') continue;

    if (event.action === 'click-on-shield') {
      state.shieldCharge.add(playerAttributes.shieldChargePerClick);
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

function applyEffects(
  effects: PlayerStateCombatEffect[],
  ctx: PlayerStateContext,
): void {
  if (effects.length === 0) return;
  const { state } = ctx;

  for (const effect of effects) {
    if (
      effect.kind === 'drain-reflect-charge' &&
      !isInFullReflectMode(state) &&
      state.drainShieldChargeCooldownMs <= 0
    ) {
      state.shieldCharge.sub(effect.amount);
      state.drainShieldChargeCooldownMs =
        PLAYER_STATE_CONFIG.drainShieldChargeCooldownMs;
      continue;
    }

    if (effect.kind === 'break-shield' && state.shieldState !== 'broken') {
      breakShield(ctx);
    }
  }
}

export function createPlayerController({
  getPlayerAttributes,
}: PlayerControllerParams): PlayerController {
  const state = createPlayerState();

  const buildContext = (): PlayerStateContext => {
    return {
      state,
      playerAttributes: getPlayerAttributes(),
    };
  };

  return {
    getPlayerStateSnapshot: () => getPlayerStateSnapshot(state),
    resetReflectCharge: () => resetShieldCharges(state),
    step: (dtMs) => step(dtMs, buildContext()),
    processPlayerAction: (payload) => processPlayerAction(payload, state),
    reset: () => resetPlayerState(state),
    applyEffects: (effects) => applyEffects(effects, buildContext()),
  };
}
