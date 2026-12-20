<script lang="ts">
  import Shield from './lib/components/Shield.svelte';
  import { createVitalsController } from './sim/vitals';

  const vitals = createVitalsController();

  let vitalsSnapshot = $state(vitals.getSnapshot());

  function beginCombat() {
    vitals.applyIncomingDamage({ amount: 20 });
    vitalsSnapshot = vitals.getSnapshot();
  }
</script>

<main>
  <header>
    <span class="text-truncate title">PROJECT A</span>
    <span class="text-truncate meta">Last Run 18.4s</span>
  </header>
  <section class="vitals">
    <fieldset>
      <legend>Stats</legend>
      <p class="text-truncate">[$S] x250</p>
      <p class="text-truncate">
        [SH] {vitalsSnapshot.shield}/{vitalsSnapshot.maxShield} [{'█'.repeat(16)}]
      </p>
      <p class="text">
        [HP] {vitalsSnapshot.hp}/{vitalsSnapshot.maxHp} [{'█'.repeat(16)}]
      </p>
    </fieldset>
  </section>
  <section>
    <button onclick={() => beginCombat()}>[BEGIN]</button>
    <button>[RESET]</button>
  </section>
  <div class="shield-frame">
    <Shield />
  </div>
</main>

<style>
  main {
    width: var(--content-width);
    min-height: 100dvh;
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
