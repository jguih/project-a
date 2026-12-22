import type { Queue, QueueNode, QueueNodeSnapshot } from './queue.types';

export type IdGenerator = () => string;

export function createSeqIdGenerator(prefix = 'node'): IdGenerator {
  let seq = 0;
  return () => `${prefix}-${++seq}`;
}

export function buildQueueNode<T>(
  data: T,
  nextId: IdGenerator = createSeqIdGenerator(),
): QueueNode<T> {
  return {
    id: nextId(),
    data,
    next: null,
  };
}

export function buildQueue<T>(): Queue<T> {
  let tail: QueueNode<T> | null = null;
  let head: QueueNode<T> | null = null;
  let size: number = 0;
  const idGenerator = createSeqIdGenerator();

  const isEmpty = () => size === 0;

  return {
    enqueue(data) {
      const newNode = buildQueueNode(data, idGenerator);
      if (isEmpty()) {
        tail = newNode;
        head = newNode;
      } else {
        tail!.next = newNode;
        tail = newNode;
      }
      size++;
    },
    dequeue() {
      if (isEmpty()) return null;
      const removedNode = head!;
      head = head!.next;
      if (head === null) {
        tail = null;
      }
      size--;
      return removedNode.data;
    },
    isEmpty,
    getSnapshot() {
      const nodes: QueueNodeSnapshot<T>[] = [];
      let current = head;
      let index = 0;

      while (current !== null) {
        nodes.push({
          id: current.id,
          index,
          data: current.data,
          isHead: current === head,
          isTail: current === tail,
          hasNext: current.next !== null,
        });
        current = current.next;
        index++;
      }

      return {
        nodes,
        size,
        isEmpty: isEmpty(),
      };
    },
    size() {
      return size;
    },
  };
}
