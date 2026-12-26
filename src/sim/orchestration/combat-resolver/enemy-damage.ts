import type { PlayerStateSnapshot } from '../../player-controller.type';

type ResolveEnemyDamageArgs = {
  playerState: PlayerStateSnapshot;
};

type ResolveEnemyDamageRule = (
  rawAmount: number,
  args: ResolveEnemyDamageArgs,
) => number;

const applyFullReflectMode: ResolveEnemyDamageRule = (rawAmount, { playerState }) => {
  return playerState.shieldState === 'full-reflect' ? 0 : rawAmount;
};

const ceil: ResolveEnemyDamageRule = (rawAmount) => {
  return Math.ceil(rawAmount);
};

const computeEnemyDamageRules = [applyFullReflectMode, ceil];

export function computeEnemyDamage(
  rawAmount: number,
  args: ResolveEnemyDamageArgs,
): number {
  const resolvedAmount = computeEnemyDamageRules.reduce((prev, rule) => {
    return rule(prev, args);
  }, rawAmount);

  return resolvedAmount;
}
