import type { GameLoopStateSnapshot } from '../loop.types';

export type GameEvent =
  | {
      name: 'loop:tick';
      payload: GameLoopStateSnapshot;
    }
  | {
      name: 'phase:changed';
      payload: undefined;
    };

export type GameEventWithId = { id: string } & GameEvent;

export type Listener<T extends GameEventWithId = GameEventWithId> = (event: T) => void;

export interface EventBus {
  emit: (event: GameEvent) => void;
  subscribe: (listener: Listener) => () => void;
  on: (name: GameEvent['name'], listener: Listener) => () => void;
}
