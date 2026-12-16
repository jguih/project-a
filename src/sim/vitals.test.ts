import { describe, expect, it } from "vitest";
import { createVitalsController } from "./vitals";
import type { VitalsState } from "./vitals.types";

describe("VitalsController", () => {
  it("absorbs damage with shield first and spills overflow into hp", () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        shield: 40,
        maxShield: 100,
        hp: 100,
        maxHp: 100,
      },
    });

    // Act
    vitals.applyIncomingDamage({ amount: 65 });

    // Assert
    expect(vitals.state.shield).toBe(0);
    expect(vitals.state.hp).toBe(75);
  });

  /** ˋamountˋ has to be <= 0 */
  it.each([{ amount: 0 }, { amount: -10 }, { amount: -999 }])(
    "dont absorb damage if given amount is $amount",
    ({ amount }) => {
      // Arrange
      const initialState: VitalsState = {
        shield: 50,
        maxShield: 100,
        hp: 100,
        maxHp: 100,
      };
      const vitals = createVitalsController({
        initialState,
      });

      // Act
      vitals.applyIncomingDamage({ amount });

      // Assert
      expect(vitals.state).toEqual(initialState);
    },
  );
});
