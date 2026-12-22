import type { StateSnapshotCache } from "./common/snapshot-cache";

export type GameCombatSubphase = 'preparing' | 'running' | 'victory' | 'defeat';

export type GamePhaseStateSnapshotCache = StateSnapshotCache<GamePhaseStateSnapshot>

//#region Phase State

export type GamePhase =
  | { current: 'upgrade' }
  | {
      current: 'in-combat';
      combatSubphase: GameCombatSubphase;
    };

/**
 * System phase state metadata
 */
export type GamePhaseState = { phase: GamePhase };

/**
 * Readonly representation of {@link GamePhaseState}
 */
export type GamePhaseStateSnapshot = Readonly<GamePhaseState>;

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
