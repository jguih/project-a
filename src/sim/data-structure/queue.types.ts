export interface QueueNode<T> {
  get id(): string;
  get data(): T;
  get next(): QueueNode<T> | null;
  set next(node: QueueNode<T>);
}

export interface QueueNodeSnapshot<T> {
  id: string;
  index: number;
  data: T;
  isHead: boolean;
  isTail: boolean;
  hasNext: boolean;
}

/**
 * JS Queue based on {@link https://www.geeksforgeeks.org/javascript/implementation-queue-javascript/}
 */
export interface Queue<T> {
  enqueue(el: T): void;
  dequeue(): T | null;
  isEmpty(): boolean;
  getSnapshot(): QueueSnapshot<T>;
  size(): number;
}

export interface QueueSnapshot<T> {
  nodes: QueueNodeSnapshot<T>[];
  size: number;
  isEmpty: boolean;
}
