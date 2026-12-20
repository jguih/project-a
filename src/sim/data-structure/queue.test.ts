import { describe, expect, it } from 'vitest';
import { buildQueue } from './queue';

type TestObj = {
  glyph: '-' | '=' | ';';
};

describe('Queue', () => {
  it('snapshot contains objects in order from head to tail', () => {
    // Arrange
    const queue = buildQueue<TestObj>();

    // Act
    queue.enqueue({ glyph: '-' });
    queue.enqueue({ glyph: '=' });
    queue.enqueue({ glyph: ';' });
    const snapshot = queue.getSnapshot();

    // Assert
    expect(snapshot.size).toBe(3);
    expect(snapshot.nodes.at(0)?.data.glyph).toBe('-');
    expect(snapshot.nodes.at(1)?.data.glyph).toBe('=');
    expect(snapshot.nodes.at(2)?.data.glyph).toBe(';');
  });

  it('dequeue removes head', () => {
    // Arrange
    const queue = buildQueue<TestObj>();

    // Act
    queue.enqueue({ glyph: '-' });
    queue.enqueue({ glyph: '=' });
    queue.enqueue({ glyph: ';' });
    queue.dequeue();
    queue.dequeue();
    const snapshot = queue.getSnapshot();

    // Assert
    expect(snapshot.size).toBe(1);
    expect(snapshot.nodes.at(0)?.data.glyph).toBe(';');
  });

  it('starts empty with size 0 and no nodes', () => {
    // Arrange
    const queue = buildQueue<TestObj>();

    // Act
    const snapshot = queue.getSnapshot();

    // Assert
    expect(snapshot.size).toBe(0);
    expect(snapshot.nodes).toHaveLength(0);
  });

  it('dequeue returns the removed head item in FIFO order', () => {
    // Arrange
    const queue = buildQueue<TestObj>();
    const first: TestObj = { glyph: '-' };
    const second: TestObj = { glyph: '=' };
    queue.enqueue(first);
    queue.enqueue(second);

    // Act
    const removedFirst = queue.dequeue();
    const removedSecond = queue.dequeue();

    // Assert
    expect(removedFirst).toBe(first);
    expect(removedSecond).toBe(second);
    expect(queue.getSnapshot().size).toBe(0);
  });

  it('dequeue on an empty queue returns undefined and keeps size 0', () => {
    // Arrange
    const queue = buildQueue<TestObj>();

    // Act
    const result = queue.dequeue();
    const snapshot = queue.getSnapshot();

    // Assert
    expect(result).toBeNull();
    expect(snapshot.size).toBe(0);
    expect(snapshot.nodes).toHaveLength(0);
  });

  it('supports interleaving enqueue and dequeue operations', () => {
    // Arrange
    const queue = buildQueue<TestObj>();

    // Act
    queue.enqueue({ glyph: '-' });
    queue.enqueue({ glyph: '=' });
    const firstOut = queue.dequeue();
    queue.enqueue({ glyph: ';' });
    const snapshot = queue.getSnapshot();

    // Assert
    expect(firstOut?.glyph).toBe('-');
    expect(snapshot.size).toBe(2);
    expect(snapshot.nodes.map((n) => n.data.glyph)).toEqual(['=', ';']);
  });

  it('preserves distinct object references with identical glyphs', () => {
    // Arrange
    const queue = buildQueue<TestObj>();
    const a: TestObj = { glyph: '=' };
    const b: TestObj = { glyph: '=' };

    // Act
    queue.enqueue(a);
    queue.enqueue(b);
    const snapshot = queue.getSnapshot();

    // Assert
    expect(snapshot.size).toBe(2);
    expect(snapshot.nodes.at(0)?.data).toBe(a);
    expect(snapshot.nodes.at(1)?.data).toBe(b);
    expect(snapshot.nodes.at(0)?.data).not.toBe(snapshot.nodes.at(1)?.data);
  });

  it('snapshot does not mutate when subsequent operations occur', () => {
    // Arrange
    const queue = buildQueue<TestObj>();
    queue.enqueue({ glyph: '-' });
    queue.enqueue({ glyph: '=' });

    // Act
    const beforeSnapshot = queue.getSnapshot();
    queue.dequeue();
    queue.enqueue({ glyph: ';' });
    const afterSnapshot = queue.getSnapshot();

    // Assert
    expect(beforeSnapshot.size).toBe(2);
    expect(beforeSnapshot.nodes.map((n) => n.data.glyph)).toEqual(['-', '=']);
    expect(afterSnapshot.size).toBe(2);
    expect(afterSnapshot.nodes.map((n) => n.data.glyph)).toEqual(['=', ';']);
  });

  it('draining all items allows clean re-use', () => {
    // Arrange
    const queue = buildQueue<TestObj>();
    queue.enqueue({ glyph: '-' });
    queue.enqueue({ glyph: '=' });

    // Act
    queue.dequeue();
    queue.dequeue();
    queue.enqueue({ glyph: ';' });
    const snapshot = queue.getSnapshot();

    // Assert
    expect(snapshot.size).toBe(1);
    expect(snapshot.nodes.at(0)?.data.glyph).toBe(';');
  });
});
