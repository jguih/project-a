import type { VitalsCombatEffect } from './common/combat-effects.types';
import type { VitalsCombatEvent } from './common/combat-event.types';
import type {
  ResolvedDamageManifest,
  ResolvedDamageManifestId,
} from './common/damage-manifest.types';
import { createResourcePool } from './common/resource-pool';
import { createSnapshotCache } from './common/snapshot-cache';
import { buildQueue } from './data-structure/queue';
import {
  type CreateVitalsControllerParams,
  type InitVitalsState,
  type VitalsController,
  type VitalsDamageEventTarget,
  type VitalsState,
  type VitalsStateContext,
  type VitalsStateSnapshot,
  type VitalsStateSnapshotCache,
} from './vitals.types';

//#region static system vitals params

const INITIAL_SHIELD_VALUE: number = 200;
const INITIAL_MAX_SHIELD_VALUE: number = 200;

const INITIAL_HP_VALUE: number = 50;
const INITIAL_MAX_HP_VALUE: number = 50;

const MAX_RECENT_DAMAGE_EVENTS = 20;

//#endregion

//#region Rules

function shouldIgnoreManifest(manifest: ResolvedDamageManifest): boolean {
  return manifest.to.side !== 'player';
}

//#endregion

function createVitalsState(init: InitVitalsState): VitalsState {
  return {
    shield: createResourcePool({
      init: init.shield,
    }),
    hp: createResourcePool({
      init: init.hp,
    }),
    recentDamageEvents: buildQueue(),
  };
}

function resetVitalsState({ state, cache }: VitalsStateContext) {
  state.shield = createResourcePool({
    init: { value: INITIAL_SHIELD_VALUE, maxValue: INITIAL_MAX_SHIELD_VALUE },
  });
  state.hp = createResourcePool({
    init: { value: INITIAL_HP_VALUE, maxValue: INITIAL_MAX_HP_VALUE },
  });
  cache.invalidate();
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

  if (state.recentDamageEvents.size() > MAX_RECENT_DAMAGE_EVENTS) {
    state.recentDamageEvents.dequeue();
  }
}

function applyIncomingDamage(
  manifests: ResolvedDamageManifest[],
  { state, cache }: VitalsStateContext,
): VitalsCombatEvent[] {
  if (manifests.length <= 0) return [];

  const events: VitalsCombatEvent[] = [];
  let changed = false;

  for (const manifest of manifests) {
    if (shouldIgnoreManifest(manifest)) continue;
    if (state.hp.value === 0) break;

    if (manifest.resolvedAmount === 0) {
      // Only emit a damage event so the UI can show a floating 0
      recordDamageEvent(state, manifest.id, 'shield', 0);
      changed = true;
      continue;
    }

    const prevHp = state.hp.value;
    const overflow = Math.max(0, manifest.resolvedAmount - state.shield.value);
    const shieldDt = state.shield.sub(manifest.resolvedAmount);
    let hpDt = 0;

    if (shieldDt !== 0) {
      recordDamageEvent(state, manifest.id, 'shield', shieldDt);
      changed = true;
    }

    if (overflow > 0) {
      hpDt = state.hp.sub(overflow);
      if (hpDt !== 0) {
        recordDamageEvent(state, manifest.id, 'hp', hpDt);
        changed = true;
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

  if (changed) {
    cache.invalidate();
  }

  return events;
}

function healHp(amount: number, { state, cache }: VitalsStateContext): void {
  state.hp.add(amount);
  cache.invalidate();
}

function recoverShield(amount: number, { state, cache }: VitalsStateContext): void {
  state.shield.add(amount);
  cache.invalidate();
}

function buildVitalsStateSnapshot(state: VitalsState): VitalsStateSnapshot {
  return {
    shield: state.shield.value,
    lastShieldDt: state.shield.lastValueDt,
    maxShield: state.shield.maxValue,
    hp: state.hp.value,
    lastHpDt: state.hp.lastValueDt,
    maxHp: state.hp.maxValue,
    recentDamageEvents: state.recentDamageEvents.getSnapshot(),
  };
}

function getVitalsSnapshot({ state, cache }: VitalsStateContext): VitalsStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = buildVitalsStateSnapshot(state);
  return cache.snapshot;
}

function applyEffects(effects: VitalsCombatEffect[], ctx: VitalsStateContext) {
  for (const effect of effects) {
    if (effect.kind === 'reset') {
      resetVitalsState(ctx);
    }
  }
}

export function createVitalsController(
  params: CreateVitalsControllerParams = {},
): VitalsController {
  const init = params.initialState ?? {
    hp: { value: INITIAL_HP_VALUE, maxValue: INITIAL_MAX_HP_VALUE },
    shield: { value: INITIAL_SHIELD_VALUE, maxValue: INITIAL_MAX_SHIELD_VALUE },
  };
  const state = createVitalsState(init);
  const cache: VitalsStateSnapshotCache = createSnapshotCache();

  const ctx: VitalsStateContext = {
    state,
    cache,
  };

  return {
    applyIncomingDamage: (manifests) => applyIncomingDamage(manifests, ctx),
    heal: (amount) => healHp(amount, ctx),
    recoverShield: (amount) => recoverShield(amount, ctx),
    getVitalsStateSnapshot: () => getVitalsSnapshot(ctx),
    reset: () => resetVitalsState(ctx),
    isAlive: () => state.hp.value > 0,
    applyEffects: (effects) => applyEffects(effects, ctx),
  };
}
