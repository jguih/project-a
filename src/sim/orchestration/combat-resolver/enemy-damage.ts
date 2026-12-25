import type { PlayerStateSnapshot } from '../../player-controller.type';

type ResolveEnemyDamageArgs = {
  playerState: PlayerStateSnapshot;
};

type ResolveEnemyDamageRule = (
  rawAmount: number,
  args: ResolveEnemyDamageArgs,
) => number;

const applyFullReflectMode: ResolveEnemyDamageRule = (rawAmount, { playerState }) => {
  return playerState.fullReflectModeActive ? rawAmount * 0.5 : rawAmount;
};

const ceil: ResolveEnemyDamageRule = (rawAmount) => {
  return Math.ceil(rawAmount);
};

const resolveEnemyDamageRules = [applyFullReflectMode, ceil];

export function resolveEnemyDamage(
  rawAmount: number,
  args: ResolveEnemyDamageArgs,
): number {
  const resolvedAmount = resolveEnemyDamageRules.reduce((prev, rule) => {
    return rule(prev, args);
  }, rawAmount);

  return resolvedAmount;
}
