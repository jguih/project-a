<script lang="ts">
  import { cubicOut } from 'svelte/easing';
  import { slide } from 'svelte/transition';
  import type { PlayerAttributes } from '../../sim/common/player-attributes';
  import type { UpgradeShopSnapshot } from '../../sim/orchestration/game-controller.types';
  import type { UpgradeId } from '../../sim/upgrade.data';
  import Card from './Card.svelte';
  import Shield from './Shield.svelte';

  type UpgradeShopProps = {
    snapshot: UpgradeShopSnapshot;
    playerAttributes: PlayerAttributes;
    onBuyUpgrade: (upgradeId: UpgradeId) => void;
    dialog?: HTMLDialogElement;
  };

  type AttributeDisplay = {
    label: string;
    kind: 'flat' | 'multiplier' | 'duration';
  };

  let {
    snapshot,
    playerAttributes,
    onBuyUpgrade,
    dialog = $bindable(),
  }: UpgradeShopProps = $props();

  const ATTRIBUTE_DISPLAY = {
    thornsFlat: { label: 'Flat Thorns', kind: 'flat' },
    thornsMult: { label: 'Thorns Multiplier', kind: 'multiplier' },
    thornsRatio: { label: 'Base Thorns Ratio', kind: 'multiplier' },
    reflectChargeBonusRatio: { label: 'Charge Bonus Ratio', kind: 'multiplier' },
    fullReflectModifier: { label: 'Full Reflect Multiplier', kind: 'multiplier' },
    shieldChargePerClick: { label: 'Charge per Click', kind: 'flat' },
    shieldChargeDrainPerHit: { label: 'Charge Drain per Hit', kind: 'flat' },
    fullReflectModeDurationMs: { label: 'Full Reflect Duration', kind: 'duration' },
    brokenStateDurationMs: { label: 'Broken State Duration', kind: 'duration' },
    maxHealth: { label: 'Max Health', kind: 'flat' },
    maxShield: { label: 'Max Shield', kind: 'flat' },
  } as const satisfies Record<keyof PlayerAttributes, AttributeDisplay>;

  const attributeKeys = Object.keys(ATTRIBUTE_DISPLAY) as Array<keyof PlayerAttributes>;

  function formatNumber(n: number): string {
    return String(Number(n.toFixed(3)) || 0);
  }

  function formatAttributeValue(key: keyof PlayerAttributes, current: number): string {
    switch (ATTRIBUTE_DISPLAY[key].kind) {
      case 'multiplier':
        return `${formatNumber(current)}x`;
      case 'duration':
        return `${formatNumber(current / 1000)}s`;
      case 'flat':
        return formatNumber(current);
    }
  }

  const attributeRows = $derived(
    attributeKeys.map((key) => ({
      key,
      label: ATTRIBUTE_DISPLAY[key].label,
      raw: playerAttributes[key],
      value: formatAttributeValue(key, playerAttributes[key]),
    })),
  );
</script>

<dialog bind:this={dialog} closedby={'any'}>
  <Card fullHeight fullWidth>
    {#snippet label()}
      <span>[ UPGRADES ]</span>
    {/snippet}
    <div class="upgrades-grid">
      <section class="player-stats">
        <div class="shield-frame">
          <Shield state="whole" />
        </div>
        <dl class="attributes-list">
          {#each attributeRows as row (row.key)}
            <div class="attribute-row">
              <dt>{row.label}:</dt>
              <dd>
                <span class="attribute-value">
                  {row.value}
                </span>
              </dd>
            </div>
          {/each}
        </dl>
      </section>
      <section>
        <ol class="upgrades-list">
          {#each snapshot as upgrade (upgrade.id)}
            <li
              in:slide={{ duration: 250, easing: cubicOut }}
              out:slide={{ duration: 200, easing: cubicOut }}
            >
              <button
                disabled={upgrade.status !== 'affordable'}
                onclick={() => onBuyUpgrade(upgrade.id)}
                class="upgrade-item-btn"
              >
                [{upgrade.accronym}] {upgrade.id} T({upgrade.boughtTier}/{upgrade.maxTier})
                <span>
                  {#if upgrade.status === 'maxed'}
                    maxed
                  {:else}
                    {upgrade.price.amount} $S
                  {/if}
                </span>
              </button>
            </li>
          {/each}
        </ol>
      </section>
    </div>
  </Card>
</dialog>

<style>
  dialog {
    border: none;
    padding: 0;

    width: 80dvw;
    height: 80dvh;

    background-color: transparent;
    color: var(--on-bg-1);

    &:focus-within {
      outline: none;
    }
  }

  dialog::backdrop {
    background-color: var(--backdrop-background-color);
    opacity: var(--backdrop-background-opacity);
  }

  .upgrades-grid {
    display: grid;
    grid-template-columns: clamp(320px, 30vw, 400px) 1fr;
    gap: var(--spacing-lg);
    height: 100%;
  }

  .player-stats {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-lg);
    overflow-y: auto;
  }

  .shield-frame {
    margin: 0 auto;
    width: fit-content;
  }

  .attributes-list {
    margin: 0;
    padding: var(--spacing-sm) var(--spacing-md);
    border-top: 1px solid var(--on-bg-border);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    font-size: var(--font-size-md);
  }

  .attribute-row {
    display: flex;
    justify-content: space-between;
    gap: var(--spacing-md);
  }

  .attribute-row dt {
    white-space: nowrap;
    opacity: 80%;
  }

  .attribute-row dd {
    margin: 0;
    white-space: nowrap;
    text-align: right;
  }

  .attribute-value {
    padding: 0 var(--spacing-sm);
  }

  .upgrades-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }

  .upgrade-item-btn {
    width: 100%;
    background-color: transparent;
    text-align: left;
    padding: var(--spacing-md) var(--spacing-lg);

    color: inherit;
  }
</style>
