<script lang="ts">
  import { onMount } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { slide } from 'svelte/transition';
  import type { UpgradeShopSnapshot } from '../../sim/orchestration/game-controller.types';
  import type { UpgradeId } from '../../sim/upgrade.data';
  import Card from './Card.svelte';

  type UpgradeShopProps = {
    snapshot: UpgradeShopSnapshot;
    onBuyUpgrade: (upgradeId: UpgradeId) => void;
    open: boolean;
  };

  const { snapshot, onBuyUpgrade, open = false }: UpgradeShopProps = $props();
  let dialog: HTMLDialogElement | null = $state(null);

  onMount(() => {
    if (dialog) {
      dialog.showModal();
    }
  });
</script>

<dialog bind:this={dialog}>
  <Card>
    {#snippet label()}
      <span>[ UPGRADES ]</span>
    {/snippet}
    <section class="game-grid-item">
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
  </Card>
</dialog>

<style>
  dialog {
    display: block;
    margin: auto auto;
    border: none;
    padding: var(--spacing-lg) var(--spacing-sm);

    background-color: var(--bg-1);
    color: var(--on-bg-1);
  }

  dialog::backdrop {
    background-color: var(--backdrop-background-color);
    opacity: var(--backdrop-background-opacity);
  }
</style>
