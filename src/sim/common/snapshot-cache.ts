export type StateSnapshotCache<T> = {
  snapshot: T | null;
  invalidate: () => void;
};

export function createSnapshotCache<T>(): StateSnapshotCache<T> {
  return {
    snapshot: null,
    invalidate() {
      this.snapshot = null;
    },
  };
}
