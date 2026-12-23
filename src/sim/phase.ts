import { createSnapshotCache } from './common/snapshot-cache';
import type {
  EvaluateStateTransitionArgs,
  GamePhaseController,
  GamePhaseState,
  GamePhaseStateSnapshot,
  GamePhaseStateSnapshotCache,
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

function buildGamePhaseStateSnapshot(state: GamePhaseState): GamePhaseStateSnapshot {
  return { ...state };
}

function getGamePhaseStateSnapshot(
  state: GamePhaseState,
  cache: GamePhaseStateSnapshotCache,
): GamePhaseStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = buildGamePhaseStateSnapshot(state);
  return cache.snapshot;
}

function prepareCombat(
  state: GamePhaseState,
  cache: GamePhaseStateSnapshotCache,
): void {
  if (state.phase.current === 'in-combat')
    throw new InvalidGamePhaseTransitionError(
      'Can only prepare for combat when not already in combat',
      { ...state },
    );

  state.phase = {
    current: 'in-combat',
    combatSubphase: 'preparing',
  };
  cache.invalidate();
}

function isPreparedForCombat(state: GamePhaseState): boolean {
  return (
    state.phase.current === 'in-combat' && state.phase.combatSubphase === 'preparing'
  );
}

function beginCombat(state: GamePhaseState, cache: GamePhaseStateSnapshotCache): void {
  if (!isPreparedForCombat(state))
    throw new InvalidGamePhaseTransitionError('Can only begin combat after preparing', {
      ...state,
    });

  state.phase = {
    current: 'in-combat',
    combatSubphase: 'running',
  };
  cache.invalidate();
}

function beginUpgrade(state: GamePhaseState, cache: GamePhaseStateSnapshotCache): void {
  state.phase = {
    current: 'upgrade',
  };
  cache.invalidate();
}

function isCombatActive(state: GamePhaseState): boolean {
  return (
    state.phase.current === 'in-combat' && state.phase.combatSubphase === 'running'
  );
}

function evaluateStateTransition(
  state: GamePhaseState,
  cache: GamePhaseStateSnapshotCache,
  { enemiesLeftInQueue, isPlayerAlive }: EvaluateStateTransitionArgs,
): GamePhaseStateSnapshot {
  if (!isCombatActive(state)) return getGamePhaseStateSnapshot(state, cache);

  const defeat = () => {
    state.phase = {
      current: 'in-combat',
      combatSubphase: 'defeat',
    };
    cache.invalidate();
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
    cache.invalidate();
  }

  return getGamePhaseStateSnapshot(state, cache);
}

export function createGamePhaseController(): GamePhaseController {
  const state = createGamePhaseState();
  const cache: GamePhaseStateSnapshotCache = createSnapshotCache();

  return {
    getGamePhaseStateSnapshot: () => getGamePhaseStateSnapshot(state, cache),
    prepareCombat: () => prepareCombat(state, cache),
    beginCombat: () => beginCombat(state, cache),
    beginUpgrade: () => beginUpgrade(state, cache),
    isCombatActive: () => isCombatActive(state),
    evaluateStateTransition: (args) => evaluateStateTransition(state, cache, args),
  };
}
