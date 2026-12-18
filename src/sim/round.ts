import type { RoundController, RoundState, RoundStateSnapshot } from './round.types';

export function createRoundState(overrides: Partial<RoundState> = {}): RoundState {
  return {
    phase: 'upgrade',
    round: 0,
    ...overrides,
  };
}

export function getRoundStateSnapshot(state: RoundState): RoundStateSnapshot {
  return Object.freeze({
    phase: state.phase,
    round: state.round,
  } as RoundStateSnapshot);
}

export function beginCombat(state: RoundState): void {
  if (state.phase === 'combat') return;

  state.phase = 'combat';
  state.round++;
}

export function beginUpgrade(state: RoundState): void {
  if (state.phase === 'upgrade') return;

  state.phase = 'upgrade';
  state.round++;
}

export function createRoundController(): RoundController {
  const state = createRoundState();

  return {
    getSnapshot: () => getRoundStateSnapshot(state),
    beginCombat: () => beginCombat(state),
    beginUpgrade: () => beginUpgrade(state),
  };
}
