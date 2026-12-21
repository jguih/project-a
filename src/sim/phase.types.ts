export type GamePhase = 'upgrade' | 'in-combat';
export type GameCombatSubphase = 'preparing' | 'running' | 'completed' | null;

//#region Phase State

/**
 * System phase state metadata
 */
export interface GamePhaseState {
  /** Current phase */
  phase: GamePhase;
  /** Current combat phase */
  combatPhase: GameCombatSubphase;
}

/**
 * Readonly representation of {@link GamePhaseState}
 */
export interface GamePhaseStateSnapshot extends Readonly<{
  phase: GamePhase;
  combatPhase: GameCombatSubphase;
}> {}

// #endregion

export type EvaluateStateTransitionArgs = {
  isPlayerAlive: boolean;
  enemiesLeftInQueue: number;
};

/**
 * Public interface for managing the system's phase state
 */
export interface GamePhaseController {
  getGamePhaseStateSnapshot: () => GamePhaseStateSnapshot;
  prepareCombat: () => void;
  beginCombat: () => void;
  beginUpgrade: () => void;
  isCombatActive: () => boolean;
  evaluateStateTransition: (
    args: EvaluateStateTransitionArgs,
  ) => GamePhaseStateSnapshot;
}
