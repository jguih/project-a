import type {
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

export function getGamePhaseStateSnapshot(
  state: GamePhaseState,
): GamePhaseStateSnapshot {
  return Object.freeze({
    phase: state.phase,
    combatPhase: state.combatPhase,
  } as GamePhaseStateSnapshot);
}

export class InvalidGamePhaseTransitionError extends Error {
  constructor(message: string, ctx: object) {
    super(`${message}: "${JSON.stringify(ctx)}"`);
    this.name = 'InvalidGamePhaseTransitionError';
  }
}

export function prepareCombat(state: GamePhaseState): void {
  const phase = 'in-combat';
  const combatPhase = 'preparing';

  state.phase = phase;
  state.combatPhase = combatPhase;
}

export function beginCombat(state: GamePhaseState): void {
  const combatPhase = 'running';

  if (state.phase !== 'in-combat' || state.combatPhase !== 'preparing')
    throw new InvalidGamePhaseTransitionError('Can only begin combat after preparing', {
      ...state,
    });

  state.combatPhase = combatPhase;
}

export function beginUpgrade(state: GamePhaseState): void {
  const phase = 'upgrade';
  const combatPhase = null;

  state.phase = phase;
  state.combatPhase = combatPhase;
}

export function createGamePhaseController(): GamePhaseController {
  const state = createGamePhaseState();

  return {
    getGamePhaseStateSnapshot: () => getGamePhaseStateSnapshot(state),
    prepareCombat: () => prepareCombat(state),
    beginCombat: () => beginCombat(state),
    beginUpgrade: () => beginUpgrade(state),
  };
}
