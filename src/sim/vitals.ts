import { type VitalsState } from './vitals.types.ts';

export const createVitalsState = (overrides: Partial<VitalsState> = {}): VitalsState => {
  return {
    shield: 100,
    maxShield: 100,
    hp: 100,
    maxHp: 100,
    ...overrides
  }
}

export const applyIncomingDamage = (args: { state: VitalsState, amount: number }): void => {
  const { state, amount } = args;

  if (state.hp <= 0 || amount <= 0) return;

  const absorbedByShield = Math.min(state.shield, amount);
  state.shield -= absorbedByShield;

  const overflow = amount - absorbedByShield;
  if (overflow > 0) {
    state.hp = Math.max(0, state.hp - overflow);
  }
}