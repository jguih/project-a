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
  add(amount: number): void;
  /** Decreases resource value. */
  sub(amount: number): void;
};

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
    add(amount) {
      if (amount <= 0) return;
      const dt = value + amount;
      value = Math.min(maxValue, dt);
      lastValueDt = dt;
    },
    sub(amount) {
      if (amount <= 0) return;

      const diff = value - amount;
      let dt = null;

      if (diff >= 0) {
        dt = -amount;
      } else {
        dt = -value;
      }

      value = Math.max(0, diff);
      lastValueDt = dt;
    },
  };
}
