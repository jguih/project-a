<script lang="ts">
  import { onMount } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { slide } from 'svelte/transition';
  import type { UpgradeShopSnapshot } from '../../sim/orchestration/game-controller.types';
  import type { UpgradeId } from '../../sim/upgrade.data';
  import Card from './Card.svelte';
  import Shield from './Shield.svelte';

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
    <div class="upgrades-grid">
      <section class="player-stats">
        <div class="shield-frame">
          <Shield state="whole" />
        </div>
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
    display: block;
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
  }

  .shield-frame {
    margin: 0 auto;
    width: fit-content;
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
