<script lang="ts">
  import Shield from './lib/components/Shield.svelte';
  import { createGameLoopController } from './sim/loop';
  import { createVitalsController } from './sim/vitals';

  const vitals = createVitalsController();
  const loop = createGameLoopController();

  let vitalsSnapshot = $state(vitals.getSnapshot());
</script>

<div class="viewport-frame">
  <main class="game-shell">
    <header class="ascii-container hud-header">
      <span class="ascii-base ascii-text">PROJECT A</span>
      <span class="ascii-base ascii-text">LAST RUN 18.4s</span>
    </header>
    <section class="ascii-container">
      <p class="ascii-base ascii-text">[$S] x250</p>
      <p class="ascii-base ascii-text">
        [SH] {vitalsSnapshot.shield}/{vitalsSnapshot.maxShield} [{'█'.repeat(16)}]
      </p>
      <p class="ascii-base ascii-text">
        [HP] {vitalsSnapshot.hp}/{vitalsSnapshot.maxHp} [{'█'.repeat(16)}]
      </p>
    </section>
    <div class="shield-container">
      <Shield />
    </div>
  </main>
</div>

<style>
  .hud-header {
    display: flex;
    justify-content: space-between;
    gap: 1ch;
  }

  .viewport-frame {
    min-height: 100dvh;
    display: grid;
    place-items: center;
  }

  .game-shell {
    width: 100dvw;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    border: 1px solid #1e293b37;
    overflow-x: clip;
  }

  .shield-container {
    margin-top: auto;
    align-self: center;
  }
</style>
