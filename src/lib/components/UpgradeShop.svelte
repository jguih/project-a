<script lang="ts">
  import { cubicOut } from 'svelte/easing';
  import { slide } from 'svelte/transition';
  import type { UpgradeShopSnapshot } from '../../sim/orchestration/game-controller.types';
  import type { UpgradeId } from '../../sim/upgrade.data';

  type UpgradeShopProps = {
    snapshot: UpgradeShopSnapshot;
    onBuyUpgrade: (upgradeId: UpgradeId) => void;
  };

  const { snapshot, onBuyUpgrade }: UpgradeShopProps = $props();
</script>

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
