export type RoundPhase = 'upgrade' | 'combat';

//#region Round State

/**
 * System round state metadata
 */
export interface RoundState {
  /** Current phase */
  phase: RoundPhase;
  /** Total number of rounds */
  round: number;
}

/**
 * Readonly representation of {@link RoundState}
 */
export interface RoundStateSnapshot extends Readonly<{
  /** Current phase */
  phase: RoundPhase;
  /** Total number of rounds */
  round: number;
}> {}

// #endregion

/**
 * Public interface for managing the system's round state
 */
export interface RoundController {
  getSnapshot: () => RoundStateSnapshot;
  beginCombat: () => void;
  beginUpgrade: () => void;
}
