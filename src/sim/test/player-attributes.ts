import type {
  PlayerAttributes,
  PlayerAttributesGetter,
} from '../common/player-attributes';

const BASE_STATS = {
  /** Base thorns even when reflect charge is empty (0.2 = 20%) */
  thornsRatio: 0.2,
  /** Extra thorns added as reflect charge fills (0.2 + 0.3 = 50% at 25/25) */
  reflectChargeBonusRatio: 0.3,
  /** Total damage taken is multiplied by this value when in 'full-reflect' mode */
  fullReflectRatio: 1.4,
  /** Number of shield charged given per click on shield */
  shieldChargePerClick: 1,
  /** Number of shield charges to drain per hit */
  shieldChargeDrainPerHit: 1,
  /** Duration in MS of the full-reflect mode */
  fullReflectModeDurationMs: 3000,
  /** Duration in MS of the shield's broken state */
  brokenStateDurationMs: 6000,

  // #region Vitals
  maxHealth: 100,
  maxShield: 200,
  // #endregion
} as const;

export function buildTestPlayerAttributesGetter(
  overrides: Partial<PlayerAttributes> = {},
): PlayerAttributesGetter {
  return () => ({
    thornsRatio: BASE_STATS.thornsRatio,
    reflectChargeBonusRatio: BASE_STATS.reflectChargeBonusRatio,
    fullReflectModifier: BASE_STATS.fullReflectRatio,
    thornsFlat: 0,
    thornsMult: 1,
    shieldChargePerClick: BASE_STATS.shieldChargePerClick,
    shieldChargeDrainPerHit: BASE_STATS.shieldChargeDrainPerHit,
    fullReflectModeDurationMs: BASE_STATS.fullReflectModeDurationMs,
    brokenStateDurationMs: BASE_STATS.brokenStateDurationMs,
    maxHealth: BASE_STATS.maxHealth,
    maxShield: BASE_STATS.maxShield,
    ...overrides,
  });
}
