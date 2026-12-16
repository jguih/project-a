type ModifierFnArgs = {
  state: VitalsState;
  amount: number;
};

//#region shield

export interface ShieldState {
  get value(): number;
  get maxValue(): number;
  add(amount: number): void;
  sub(amount: number): void;
}

export type InitShieldStateArgs = {
  value?: number | null;
  maxValue?: number | null;
};

export type RecoverShieldFnArgs = ModifierFnArgs;

//#endregion

//#region hp

export interface HpState {
  get value(): number;
  get maxValue(): number;
  add(amount: number): void;
  sub(amount: number): void;
}

export type InitHpStateArgs = {
  value?: number | null;
  maxValue?: number | null;
};

export type HealHpFnArgs = ModifierFnArgs;

//#endregion

//#region vitals

export interface VitalsState {
  shield: ShieldState;
  hp: HpState;
}

export type InitVitalsState = {
  shield?: InitShieldStateArgs;
  hp?: InitHpStateArgs;
};

export interface VitalsSnapshot {
  shield: number;
  maxShield: number;
  hp: number;
  maxHp: number;
}

export type GetVitalsSnapshotFnArgs = {
  state: VitalsState;
};

export type ApplyIncomingDamageFnArgs = ModifierFnArgs;

export type CreateVitalsControllerParams = {
  initialState: InitVitalsState;
};

export type VitalsController = {
  get state(): VitalsState;
  applyIncomingDamage: (args: Omit<ApplyIncomingDamageFnArgs, "state">) => void;
  healHp: (args: Omit<HealHpFnArgs, "state">) => void;
  recoverShield: (args: Omit<RecoverShieldFnArgs, "state">) => void;
  getVitalsSnapshot: () => VitalsSnapshot;
};

//#endregion
