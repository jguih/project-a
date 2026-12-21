import type {
  EvaluateStateTransitionArgs,
  GamePhaseController,
  GamePhaseState,
  GamePhaseStateSnapshot,
} from './phase.types';

export function createGamePhaseState(
  overrides: Partial<GamePhaseState> = {},
): GamePhaseState {
  return {
    phase: 'upgrade',
    combatPhase: null,
    ...overrides,
  };
}

function getGamePhaseStateSnapshot(state: GamePhaseState): GamePhaseStateSnapshot {
  return Object.freeze({
    phase: state.phase,
    combatPhase: state.combatPhase,
  } as GamePhaseStateSnapshot);
}

class InvalidGamePhaseTransitionError extends Error {
  constructor(message: string, ctx: object) {
    super(`${message}: "${JSON.stringify(ctx)}"`);
    this.name = 'InvalidGamePhaseTransitionError';
  }
}

function prepareCombat(state: GamePhaseState): void {
  state.phase = 'in-combat';
  state.combatPhase = 'preparing';
}

function beginCombat(state: GamePhaseState): void {
  if (state.phase !== 'in-combat' || state.combatPhase !== 'preparing')
    throw new InvalidGamePhaseTransitionError('Can only begin combat after preparing', {
      ...state,
    });

  state.combatPhase = 'running';
}

function beginUpgrade(state: GamePhaseState): void {
  const phase = 'upgrade';
  const combatPhase = null;

  state.phase = phase;
  state.combatPhase = combatPhase;
}

function isCombatActive(state: GamePhaseState): boolean {
  return state.phase === 'in-combat';
}

function evaluateStateTransition(
  state: GamePhaseState,
  { enemiesLeftInQueue, isPlayerAlive }: EvaluateStateTransitionArgs,
): GamePhaseStateSnapshot {
  if (!isPlayerAlive && enemiesLeftInQueue > 0)
    // TODO: transition to defeat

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
