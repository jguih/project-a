import { describe, expect, it, vi } from 'vitest';
import { createTestFrameController } from '../lib/test/frame-controller';
import { createGameLoopController } from './loop';
import { createEventBus } from './orchestration/event-bus';

const buildGameLoopController = () => {
  const frame = createTestFrameController();
  const eventBus = createEventBus();

  const loop = createGameLoopController({
    requestFrame: frame.requestFrame,
    cancelFrame: frame.cancelFrame,
    eventBus,
  });

  return { frame, loop, eventBus };
};

describe('GameLoopController', () => {
  it('starts the loop and schedules the first animation frame', () => {
    // Arrange
    const { loop, frame } = buildGameLoopController();

    // Act
    loop.start();

    // Assert
    expect(frame.requestFrame).toHaveBeenCalledTimes(1);
    expect(frame.requestFrame).toHaveBeenCalledWith(expect.any(Function));
    expect(frame.cancelFrame).not.toHaveBeenCalled();
    expect(frame.pendingCount()).toBe(1);
  });

  it('starting the loop is idempotent', () => {
    // Arrange
    const { loop, frame } = buildGameLoopController();

    // Act
    loop.start();
    loop.start();

    // Assert
    expect(frame.requestFrame).toHaveBeenCalledTimes(1);
    expect(frame.requestFrame).toHaveBeenCalledWith(expect.any(Function));
    expect(frame.cancelFrame).not.toHaveBeenCalled();
    expect(frame.pendingCount()).toBe(1);
  });

  it('stopping the loop is idempotent', () => {
    // Arrange
    const { loop, frame } = buildGameLoopController();

    // Act
    loop.start();
    loop.stop();
    loop.stop();

    // Assert
    expect(frame.requestFrame).toHaveBeenCalledTimes(1);
    expect(frame.requestFrame).toHaveBeenCalledWith(expect.any(Function));
    expect(frame.cancelFrame).toHaveBeenCalledTimes(1);
    expect(frame.cancelFrame).toHaveBeenCalledWith(expect.any(Number));
    expect(frame.pendingCount()).toBe(0);
  });

  it('stops the loop and and cancels the scheduled frame', () => {
    // Arrange
    const { loop, frame } = buildGameLoopController();

    // Act
    loop.start();
    loop.stop();

    // Assert
    expect(frame.requestFrame).toHaveBeenCalledTimes(1);
    expect(frame.requestFrame).toHaveBeenCalledWith(expect.any(Function));
    expect(frame.cancelFrame).toHaveBeenCalledTimes(1);
    expect(frame.cancelFrame).toHaveBeenCalledWith(expect.any(Number));
    expect(frame.pendingCount()).toBe(0);
  });

  it('calls tick on stepFrame and emits frame events', () => {
    // Arrange
    const { loop, frame, eventBus } = buildGameLoopController();
    const onTick = vi.fn();

    // Act
    eventBus.on('loop:tick', onTick);
    loop.start();

    // Assert
    expect(frame.pendingCount()).toBe(1);
    expect(onTick).not.toHaveBeenCalled();

    frame.stepFrame(1000);
    expect(onTick).toHaveBeenCalledTimes(1);

    frame.stepFrame(1016);
    expect(onTick).toHaveBeenCalledTimes(2);

    loop.stop();
    expect(frame.cancelFrame).toHaveBeenCalled();
  });
});
