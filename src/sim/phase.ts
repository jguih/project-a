import type {
  GameCombatSubphase,
  GamePhase,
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
  constructor(
    from: { phase: GamePhase; combatPhase: GameCombatSubphase },
    action: { phase: GamePhase; combatPhase: GameCombatSubphase },
  ) {
    super(
      `Invalid game phase transition: cannot "${JSON.stringify(action)}" from "${JSON.stringify(from)}"`,
    );
    this.name = 'InvalidGamePhaseTransitionError';
  }
}

export function prepareCombat(state: GamePhaseState): void {
  const phase = 'in-combat';
  const combatPhase = 'preparing';

  if (state.phase === 'in-combat' || state.combatPhase !== null)
    throw new InvalidGamePhaseTransitionError({ ...state }, { phase, combatPhase });

  state.phase = phase;
  state.combatPhase = combatPhase;
}

export function beginCombat(state: GamePhaseState): void {
  const combatPhase = 'running';

  if (state.phase !== 'in-combat' || state.combatPhase !== 'preparing')
    throw new InvalidGamePhaseTransitionError(
      { ...state },
      { phase: state.phase, combatPhase },
    );

  state.combatPhase = combatPhase;
}

export function beginUpgrade(state: GamePhaseState): void {
  const phase = 'upgrade';
  const combatPhase = null;

  if (state.phase === 'upgrade')
    throw new InvalidGamePhaseTransitionError({ ...state }, { phase, combatPhase });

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
