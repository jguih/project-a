export const atLeast = (value: number, min: number): number =>
  value < min ? min : value;

export const atMost = (value: number, max: number): number =>
  value > max ? max : value;