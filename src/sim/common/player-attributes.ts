export type PlayerAttributes = Readonly<{
  thornsRatio: number;
  reflectChargeBonusRatio: number;
  fullReflectModifier: number;
  thornsFlat: number;
  thornsMult: number;
  shieldChargePerClick: number;
  shieldChargeDrainPerHit: number;
  fullReflectModeDurationMs: number;
  brokenStateDurationMs: number;
  maxHealth: number;
  maxShield: number;
  passiveShieldChargeGain: number;
}>;

export type PlayerAttributesGetter = () => PlayerAttributes;
