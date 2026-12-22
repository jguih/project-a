import type {
  EvaluateStateTransitionArgs,
  GamePhaseController,
  GamePhaseState,
  GamePhaseStateSnapshot,
} from './phase.types';

export class InvalidGamePhaseTransitionError extends Error {
  constructor(message: string, ctx: object) {
    super(`${message}: "${JSON.stringify(ctx)}"`);
    this.name = 'InvalidGamePhaseTransitionError';
  }
}

function createGamePhaseState(): GamePhaseState {
  return {
    phase: { current: 'upgrade' },
  };
}

function getGamePhaseStateSnapshot(state: GamePhaseState): GamePhaseStateSnapshot {
  return Object.freeze({
    phase: state.phase,
  } as GamePhaseStateSnapshot);
}

function prepareCombat(state: GamePhaseState): void {
  if (state.phase.current === 'in-combat')
    throw new InvalidGamePhaseTransitionError(
      'Can only prepare for combat when not already in combat',
      { ...state },
    );

  state.phase = {
    current: 'in-combat',
    combatSubphase: 'preparing',
  };
}

function isPreparedForCombat(state: GamePhaseState): boolean {
  return (
    state.phase.current === 'in-combat' && state.phase.combatSubphase === 'preparing'
  );
}

function beginCombat(state: GamePhaseState): void {
  if (!isPreparedForCombat(state))
    throw new InvalidGamePhaseTransitionError('Can only begin combat after preparing', {
      ...state,
    });

  state.phase = {
    current: 'in-combat',
    combatSubphase: 'running',
  };
}

function beginUpgrade(state: GamePhaseState): void {
  state.phase = {
    current: 'upgrade',
  };
}

function isCombatActive(state: GamePhaseState): boolean {
  return state.phase.current === 'in-combat';
}

function evaluateStateTransition(
  state: GamePhaseState,
  { enemiesLeftInQueue, isPlayerAlive }: EvaluateStateTransitionArgs,
): GamePhaseStateSnapshot {
  if (!isCombatActive(state)) return getGamePhaseStateSnapshot(state);

  const defeat = () => {
    state.phase = {
      current: 'in-combat',
      combatSubphase: 'defeat',
    };
  };

  if (!isPlayerAlive && enemiesLeftInQueue > 0) {
    defeat();
  } else if (!isPlayerAlive) {
    defeat();
  }

  if (isPlayerAlive && enemiesLeftInQueue === 0) {
    state.phase = {
      current: 'in-combat',
      combatSubphase: 'victory',
    };
  }

  return getGamePhaseStateSnapshot(state);
}

export function createGamePhaseController(): GamePhaseController {
  const state = createGamePhaseState();

  return {
    getGamePhaseStateSnapshot: () => getGamePhaseStateSnapshot(state),
    prepareCombat: () => prepareCombat(state),
    beginCombat: () => beginCombat(state),
    beginUpgrade: () => beginUpgrade(state),
    isCombatActive: () => isCombatActive(state),
    evaluateStateTransition: (args) => evaluateStateTransition(state, args),
  };
}
