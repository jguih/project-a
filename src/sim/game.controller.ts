import type { GameControllerParams } from './game.controller.types';

export function createGameController({
  gameLoopController: loop,
  roundController: round,
  vitalsController: vitals,
}: GameControllerParams) {}
