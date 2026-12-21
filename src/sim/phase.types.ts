export type GamePhase = 'upgrade' | 'in-combat';
export type GameCombatSubphase = 'preparing' | 'running' | 'completed' | null;

//#region Round State

/**
 * System round state metadata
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

/**
 * Public interface for managing the system's round state
 */
export interface GamePhaseController {
  getGamePhaseStateSnapshot: () => GamePhaseStateSnapshot;
  prepareCombat: () => void;
  beginCombat: () => void;
  beginUpgrade: () => void;
}
