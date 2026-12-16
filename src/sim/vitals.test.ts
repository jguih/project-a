import { describe, expect, it } from "vitest";
import { createVitalsController } from "./vitals";
import type { InitVitalsState, VitalsState } from "./vitals.types";

describe("VitalsController", () => {
  it("absorbs damage with shield first and spills overflow into hp", () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        shield: {
          value: 40,
          maxValue: 100,
        },
        hp: {
          value: 100,
          maxValue: 100,
        },
      },
    });

    // Act
    vitals.applyIncomingDamage({ amount: 65 });

    // Assert
    const snapshot = vitals.getVitalsSnapshot();
    expect(snapshot.shield).toBe(0);
    expect(snapshot.hp).toBe(75);
  });

  /** ˋamountˋ has to be <= 0 */
  it.each([{ amount: 0 }, { amount: -10 }, { amount: -999 }])(
    "dont absorb damage if given amount is $amount",
    ({ amount }) => {
      // Arrange
      const vitals = createVitalsController({
        initialState: {
          shield: {
            value: 50,
            maxValue: 100,
          },
          hp: {
            value: 100,
            maxValue: 100,
          },
        },
      });

      // Act
      const beforeSnapshot = vitals.getVitalsSnapshot();
      vitals.applyIncomingDamage({ amount });
      const afterSnapshot = vitals.getVitalsSnapshot();

      // Assert
      expect(beforeSnapshot).toEqual(afterSnapshot);
    },
  );

  it("heals", () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        hp: {
          value: 60,
          maxValue: 100,
        },
      },
    });

    // Act
    vitals.healHp({ amount: 50 });

    // Assert
    expect(vitals.getVitalsSnapshot().hp).toBe(100);
  });

  it.each([{ amount: -50 }, { amount: 0 }])(
    "ignore $amount when healing",
    ({ amount }) => {
      // Arrange
      const vitals = createVitalsController({
        initialState: {
          hp: {
            value: 60,
            maxValue: 100,
          },
        },
      });

      // Act
      vitals.healHp({ amount });

      // Assert
      expect(vitals.getVitalsSnapshot().hp).toBe(60);
    },
  );

  it("recovers shield", () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        shield: {
          value: 60,
          maxValue: 100,
        },
      },
    });

    // Act
    vitals.recoverShield({ amount: 50 });

    // Assert
    expect(vitals.getVitalsSnapshot().shield).toBe(100);
  });

  it.each([{ amount: -50 }, { amount: 0 }])(
    "ignore $amount when recovering shield",
    ({ amount }) => {
      // Arrange
      const vitals = createVitalsController({
        initialState: {
          shield: {
            value: 60,
            maxValue: 100,
          },
        },
      });

      // Act
      vitals.recoverShield({ amount });

      // Assert
      expect(vitals.getVitalsSnapshot().shield).toBe(60);
    },
  );
});
