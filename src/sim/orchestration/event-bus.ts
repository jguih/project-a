import type { EventBus, GameEvent, GameEventWithId, Listener } from './event-bus.types';

export function createEventBus(): EventBus {
  const listeners = new Set<Listener>();
  const nameListeners = new Map<GameEvent['name'], Set<Listener>>();
  let nextEventSeq = 0;

  const nextEventId = (prefix = 'evt'): string => {
    nextEventSeq += 1;
    return `${prefix}-${nextEventSeq}`;
  };

  const emit = (newEvent: GameEvent) => {
    const id = nextEventId();
    const event: GameEventWithId = { id, ...newEvent };

    const notifyListeners = (listeners: Set<Listener>) => {
      for (const listener of listeners) {
        listener(event);
      }
    };

    notifyListeners(listeners);

    for (const [name, listeners] of nameListeners) {
      if (event.name === name) notifyListeners(listeners);
    }
  };

  const subscribe: EventBus['subscribe'] = (listener) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  const on: EventBus['on'] = (name, listener) => {
    const listeners = nameListeners.get(name);
    if (!listeners) nameListeners.set(name, new Set());
    nameListeners.get(name)!.add(listener);

    return () => {
      nameListeners.get(name)!.delete(listener);
    };
  };

  return {
    emit,
    subscribe,
    on,
  };
}
