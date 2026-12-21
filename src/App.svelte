<script lang="ts">
  import { onMount } from 'svelte';
  import ShieldAquired from './lib/components/ShieldAquired.svelte';
  import { composeGameSession } from './sim/orchestration/game-session-composer';
  import type { GameStateSnapshot } from './sim/orchestration/game-session-composer.types';

  const { gameController, getGameStateSnapshot, subscribe } = composeGameSession({
    requestFrame: requestAnimationFrame,
    cancelFrame: cancelAnimationFrame,
  });
  let gameState: GameStateSnapshot = $state(getGameStateSnapshot());

  function prepareCombat() {
    gameController.prepareCombat('zone1');
    gameController.beginCombat();
  }

  onMount(() => {
    const unsub = subscribe((newState) => (gameState = newState));
    return () => unsub();
  });
</script>

<main>
  <ShieldAquired />
  <!-- <header>
    <span class="text-truncate title">PROJECT A</span>
    <span class="text-truncate meta">Last Run 18.4s</span>
  </header>
  <section class="vitals">
    <fieldset>
      <legend>Stats</legend>
      <p class="text-truncate">[$S] x250</p>
      <p class="text-truncate">
        [SH] {gameState.vitals.shield}/{gameState.vitals.maxShield} [{'█'.repeat(16)}]
      </p>
      <p class="text">
        [HP] {gameState.vitals.hp}/{gameState.vitals.maxHp} [{'█'.repeat(16)}]
      </p>
    </fieldset>
  </section>
  <section>
    <button onclick={() => prepareCombat()}>[BEGIN]</button>
    <button>[RESET]</button>
  </section>
  <div class="shield-frame">
    <Shield />
  </div> -->
</main>

<style>
  main {
    width: var(--content-width);
    height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: 1ch;
    margin: 0 auto;
    border-left: solid 1px #0000003d;
    border-right: solid 1px #0000003d;

    background-color: var(--bg);
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1ch;
    padding: var(--spacing-sm);

    background-color: var(--header-bg);
    color: var(--on-header);

    .title {
      font-size: var(--font-size-md);
    }

    .meta {
      font-size: var(--font-size-sm);
    }
  }

  fieldset {
    padding: var(--spacing-sm);
    margin: 0 var(--spacing-md);

    border: var(--border-width) solid var(--on-bg-border);

    legend {
      background-color: var(--on-bg-border);
    }
  }

  .shield-frame {
    display: block;
    width: fit-content;
    margin: var(--spacing-lg) auto;
  }
</style>
