export type ResourcePoolArgs = {
  init: {
    value: number;
    maxValue: number;
  };
};

export type ResourcePool = {
  /** Current resource value. */
  get value(): number;
  /** Maximum resource capacity. */
  get maxValue(): number;
  /** Last change applied to value */
  get lastValueDt(): number | null;
  /** Last change applied to maxValue */
  get lastMaxValueDt(): number | null;
  /** Increases resource value. */
  add(amount: number): number;
  /** Decreases resource value. */
  sub(amount: number): number;
  setMax(amount: number): void;
  getSnapshot(): ResourcePoolSnapshot;
};

export type ResourcePoolSnapshot = Readonly<{
  value: number;
  lastValueDt: number | null;
  maxValue: number;
  lastMaxValueDt: number | null;
}>;

export function createResourcePool({ init }: ResourcePoolArgs): ResourcePool {
  let value: number = init.value;
  let lastValueDt: number | null = null;
  let maxValue: number = init.maxValue;
  let lastMaxValueDt: number | null = null;

  return {
    get value() {
      return value;
    },
    get maxValue() {
      return maxValue;
    },
    get lastValueDt() {
      return lastValueDt;
    },
    get lastMaxValueDt() {
      return lastMaxValueDt;
    },
    setMax(newMax) {
      if (newMax < 0) return;
      maxValue = newMax;
    },
    add(amount) {
      if (amount <= 0 || value >= maxValue) return 0;

      const nextValue = Math.min(maxValue, value + amount);
      const dt = nextValue - value;
      value = nextValue;
      lastValueDt = dt;
      return dt;
    },
    sub(amount) {
      if (amount <= 0 || value <= 0) return 0;

      const nextValue = Math.max(0, value - amount);
      const dt = nextValue - value;
      value = nextValue;
      lastValueDt = dt;
      return dt;
    },
    getSnapshot() {
      return {
        value,
        maxValue,
        lastValueDt,
        lastMaxValueDt,
      };
    },
  };
}
