export interface GameLoopContext {
  dt: number;
  lastTime: number;
  frameId: number | null;
}

export type GenericHandler = (context: GameLoopContext) => void;

export interface GameLoopControllerParams {
  onFrame?: GenericHandler;
}

export type UnregisterListenerFn = () => void;

export type GameLoopEventMap = {
  frame: GenericHandler;
  delta: GenericHandler;
};

export type GameLoopEvent = keyof GameLoopEventMap;

export type GameLoopEventHandler<E extends GameLoopEvent = GameLoopEvent> =
  GameLoopEventMap[E];

export type GameLoopEventListener = {
  event: GameLoopEvent;
  handler: GameLoopEventHandler;
};

export type RegisterListenerFn = <E extends GameLoopEvent>(
  event: E,
  handler: GameLoopEventHandler<E>,
) => UnregisterListenerFn;

export interface GameLoopController {
  start: () => void;
  stop: () => void;
  register: RegisterListenerFn;
}
