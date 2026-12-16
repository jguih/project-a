export interface VitalsState {
  shield: number;
  maxShield: number;
  hp: number;
  maxHp: number;
}

export type ApplyIncomingDamageFnArgs = {
  state: VitalsState;
  amount: number;
};

export type CreateVitalsControllerParams = {
  initialState: VitalsState;
};

export type VitalsController = {
  get state(): VitalsState;
  applyIncomingDamage: (args: Omit<ApplyIncomingDamageFnArgs, "state">) => void;
};
