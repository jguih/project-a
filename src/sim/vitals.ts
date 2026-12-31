import type {
  ResolvedDamageManifest,
  ResolvedDamageManifestId,
} from './common/damage-manifest.types';
import type {
  PlayerAttributes,
  PlayerAttributesGetter,
} from './common/player-attributes';
import { createResourcePool } from './common/resource-pool';
import { buildQueue } from './data-structure/queue';
import {
  type CreateVitalsControllerParams,
  type MaxVitalsMode,
  type MaxVitalsUpdate,
  type VitalsCombatEffect,
  type VitalsCombatEvent,
  type VitalsController,
  type VitalsDamageEventTarget,
  type VitalsState,
  type VitalsStateSnapshot,
} from './vitals.types';

type VitalsStateContext = {
  state: VitalsState;
  getPlayerAttributes: PlayerAttributesGetter;
};

//#region static system vitals params

const VITALS_CONFIG = {
  maxRecentDamageEvents: 20,
} as const;

//#endregion

//#region Rules

function shouldIgnoreManifest(manifest: ResolvedDamageManifest): boolean {
  return manifest.to.side !== 'player';
}

//#endregion

function createVitalsState(playerAttributes: PlayerAttributes): VitalsState {
  return {
    shield: createResourcePool({
      init: { value: playerAttributes.maxShield, maxValue: playerAttributes.maxShield },
    }),
    hp: createResourcePool({
      init: {
        value: playerAttributes.maxHealth,
        maxValue: playerAttributes.maxHealth,
      },
    }),
    recentDamageEvents: buildQueue(),
  };
}

function resetVitalsState({ state, getPlayerAttributes }: VitalsStateContext) {
  const playerAttributes = getPlayerAttributes();

  state.shield = createResourcePool({
    init: { value: playerAttributes.maxShield, maxValue: playerAttributes.maxShield },
  });
  state.hp = createResourcePool({
    init: { value: playerAttributes.maxHealth, maxValue: playerAttributes.maxHealth },
  });
}

function buildDamageEventKey(
  manifestId: ResolvedDamageManifestId,
  target: VitalsDamageEventTarget,
): string {
  return `${manifestId}:${target}`;
}

function recordDamageEvent(
  state: VitalsState,
  manifestId: ResolvedDamageManifest['id'],
  target: VitalsDamageEventTarget,
  resolvedAmount: number,
): void {
  state.recentDamageEvents.enqueue({
    key: buildDamageEventKey(manifestId, target),
    manifestId,
    target,
    resolvedAmount,
  });

  if (state.recentDamageEvents.size() > VITALS_CONFIG.maxRecentDamageEvents) {
    state.recentDamageEvents.dequeue();
  }
}

function applyIncomingDamage(
  manifests: ResolvedDamageManifest[],
  { state }: VitalsStateContext,
): VitalsCombatEvent[] {
  if (manifests.length <= 0) return [];

  const events: VitalsCombatEvent[] = [];

  for (const manifest of manifests) {
    if (shouldIgnoreManifest(manifest)) continue;
    if (state.hp.value === 0) break;

    if (manifest.resolvedAmount === 0) {
      // Only emit a damage event so the UI can show a floating 0
      recordDamageEvent(state, manifest.id, 'shield', 0);
      continue;
    }

    const prevHp = state.hp.value;
    const overflow = Math.max(0, manifest.resolvedAmount - state.shield.value);
    const shieldDt = state.shield.sub(manifest.resolvedAmount);
    let hpDt = 0;

    if (shieldDt !== 0) {
      recordDamageEvent(state, manifest.id, 'shield', shieldDt);
    }

    if (overflow > 0) {
      hpDt = state.hp.sub(overflow);
      if (hpDt !== 0) {
        recordDamageEvent(state, manifest.id, 'hp', hpDt);
      }
    }

    events.push({
      attacker: manifest.from,
      hpDt: Math.abs(hpDt),
      shieldDt: Math.abs(shieldDt),
      kind: 'player-damaged',
      manifestId: manifest.id,
    });

    if (prevHp > 0 && state.hp.value <= 0) {
      events.push({
        kind: 'player-defeated',
        attacker: manifest.from,
        manifestId: manifest.id,
      });
      break;
    }
  }

  return events;
}

function healHp(amount: number, { state }: VitalsStateContext): void {
  state.hp.add(amount);
}

function recoverShield(amount: number, { state }: VitalsStateContext): void {
  state.shield.add(amount);
}

function getVitalsSnapshot({ state }: VitalsStateContext): VitalsStateSnapshot {
  return {
    shield: state.shield.value,
    maxShield: state.shield.maxValue,
    hp: state.hp.value,
    maxHp: state.hp.maxValue,
    recentDamageEvents: state.recentDamageEvents.getSnapshot(),
  };
}

function applyEffects(effects: VitalsCombatEffect[], ctx: VitalsStateContext) {
  for (const effect of effects) {
    if (effect.kind === 'reset') {
      resetVitalsState(ctx);
    }
  }
}

function setMaxVitals(
  newMaxVitals: MaxVitalsUpdate,
  mode: MaxVitalsMode,
  { state }: VitalsStateContext,
) {
  switch (mode) {
    case 'grant-delta': {
      const shieldDt = newMaxVitals.maxShield - state.shield.maxValue;
      state.shield.setMax(newMaxVitals.maxShield);
      state.shield.add(shieldDt);

      const hpDt = newMaxVitals.maxHp - state.hp.maxValue;
      state.hp.setMax(newMaxVitals.maxHp);
      state.hp.add(hpDt);
      break;
    }
    case 'refill': {
      state.shield.setMax(newMaxVitals.maxShield);
      state.shield.add(newMaxVitals.maxShield);

      state.hp.setMax(newMaxVitals.maxHp);
      state.hp.add(newMaxVitals.maxHp);
      break;
    }
  }
}

export function createVitalsController({
  getPlayerAttributes,
}: CreateVitalsControllerParams): VitalsController {
  const state = createVitalsState(getPlayerAttributes());
  const ctx: VitalsStateContext = {
    state,
    getPlayerAttributes,
  };

  return {
    applyIncomingDamage: (manifests) => applyIncomingDamage(manifests, ctx),
    heal: (amount) => healHp(amount, ctx),
    recoverShield: (amount) => recoverShield(amount, ctx),
    getVitalsStateSnapshot: () => getVitalsSnapshot(ctx),
    reset: () => resetVitalsState(ctx),
    isAlive: () => state.hp.value > 0,
    applyEffects: (effects) => applyEffects(effects, ctx),
    setMaxVitals: (newMaxVitals, mode) => setMaxVitals(newMaxVitals, mode, ctx),
  };
}
