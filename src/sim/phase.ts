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

export function prepareCombat(state: GamePhaseState): void {
  if (state.phase === 'in-combat') return;
  state.phase = 'in-combat';
  state.combatPhase = 'preparing';
}

export function beginCombat(state: GamePhaseState): void {
  if (state.phase !== 'in-combat' || state.combatPhase !== 'preparing') return;
  state.combatPhase = 'running';
}

export function beginUpgrade(state: GamePhaseState): void {
  if (state.phase === 'upgrade') return;
  state.phase = 'upgrade';
  state.combatPhase = null;
}

export function createGamePhaseController(): GamePhaseController {
  const state = createGamePhaseState();

  return {
    getSnapshot: () => getGamePhaseStateSnapshot(state),
    prepareCombat: () => prepareCombat(state),
    beginCombat: () => beginCombat(state),
    beginUpgrade: () => beginUpgrade(state),
  };
}
