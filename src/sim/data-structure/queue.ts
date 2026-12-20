import type { Queue, QueueNode, QueueNodeSnapshot, QueueSnapshot } from './queue.types';

export function buildQueueNode<T>(data: T): QueueNode<T> {
  return {
    id: `node-${JSON.stringify(data)}`,
    data,
    next: null,
  };
}

export function buildQueue<T>(): Queue<T> {
  let tail: QueueNode<T> | null = null;
  let head: QueueNode<T> | null = null;
  let size: number = 0;

  const isEmpty = () => size === 0;

  return {
    enqueue(data) {
      const newNode = buildQueueNode(data);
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
  };
}
