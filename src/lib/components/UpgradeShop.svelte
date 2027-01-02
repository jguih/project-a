<script lang="ts">
  import { cubicOut } from 'svelte/easing';
  import { slide } from 'svelte/transition';
  import type { PlayerAttributes } from '../../sim/common/player-attributes';
  import type { UpgradeShopSnapshot } from '../../sim/orchestration/game-controller.types';
  import type { UpgradeId } from '../../sim/upgrade.data';
  import Button from './Button.svelte';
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

  const ATTRIBUTE_GROUPS = [
    {
      title: 'THORNS',
      keys: [
        'thornsFlat',
        'thornsMult',
        'thornsRatio',
        'reflectChargeBonusRatio',
        'fullReflectModifier',
      ],
    },
    {
      title: 'SHIELD & TIMING',
      keys: [
        'shieldChargePerClick',
        'shieldChargeDrainPerHit',
        'fullReflectModeDurationMs',
        'brokenStateDurationMs',
      ],
    },
    {
      title: 'VITALS',
      keys: ['maxHealth', 'maxShield'],
    },
  ] as const satisfies ReadonlyArray<{
    title: string;
    keys: ReadonlyArray<keyof PlayerAttributes>;
  }>;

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

  const attributeGroups = $derived(
    ATTRIBUTE_GROUPS.map((group) => ({
      title: group.title,
      rows: group.keys.map((key) => ({
        key,
        label: ATTRIBUTE_DISPLAY[key].label,
        value: formatAttributeValue(key, playerAttributes[key]),
      })),
    })),
  );
</script>

<dialog bind:this={dialog} closedby={'any'}>
  <Card fullHeight fullWidth>
    {#snippet label()}
      <span>[ STATS & UPGRADES ]</span>
    {/snippet}
    <div class="upgrades-grid">
      <Card>
        {#snippet label()}
          <span>[ STATS ]</span>
        {/snippet}
        <section class="player-stats">
          <div class="shield-frame">
            <Shield shieldState="whole" />
          </div>

          <div class="attributes-groups">
            {#each attributeGroups as group (group.title)}
              <div class="attribute-group">
                <h3 class="group-title">{group.title}</h3>
                <dl class="attributes-list">
                  {#each group.rows as row (row.key)}
                    <Button>
                      <div class="attribute-row">
                        <dt>{row.label}:</dt>
                        <dd>
                          <span class="attribute-value">{row.value}</span>
                        </dd>
                      </div>
                    </Button>
                  {/each}
                </dl>
              </div>
            {/each}
          </div>
        </section>
      </Card>

      <Card>
        {#snippet label()}
          <span>[ UPGRADES ]</span>
        {/snippet}
        <section class="upgrades">
          <ol class="upgrades-list">
            {#each snapshot as upgrade (upgrade.id)}
              <li
                in:slide={{ duration: 250, easing: cubicOut }}
                out:slide={{ duration: 200, easing: cubicOut }}
              >
                <Button
                  disabled={upgrade.status !== 'affordable'}
                  onclick={() => onBuyUpgrade(upgrade.id)}
                  fullWidth
                >
                  <p class="upgrade-content">
                    [{upgrade.accronym}] {upgrade.id} T({upgrade.boughtTier}/{upgrade.maxTier})
                    <span>
                      {#if upgrade.status === 'maxed'}
                        maxed
                      {:else}
                        {upgrade.price.amount} $S
                      {/if}
                    </span>
                  </p>
                </Button>
              </li>
            {/each}
          </ol>
        </section>
      </Card>
    </div>
  </Card>
</dialog>

<style>
  dialog {
    border: none;
    padding: 0;

    width: 80dvw;
    height: 80dvh;
    overflow-y: hidden;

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
    overflow-y: hidden;
  }

  .player-stats {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-lg);
    overflow-y: auto;
  }

  .player-stats,
  .upgrades {
    padding: var(--spacing-md) var(--spacing-lg);
  }

  .shield-frame {
    margin: 0 auto;
    width: fit-content;
  }

  .attributes-groups {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
    padding-top: var(--spacing-sm);
  }

  .group-title {
    margin: 0 0 var(--spacing-sm);
    font-size: var(--font-size-md);
    opacity: 0.6;
  }

  .attributes-list {
    margin: 0;
    padding: var(--spacing-sm) var(--spacing-md);
    border-top: 1px solid var(--on-bg-border);
    display: flex;
    flex-direction: column;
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

  .upgrade-content {
    width: 100%;
    text-align: start;
  }
</style>
