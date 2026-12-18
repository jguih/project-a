<script lang="ts">
  import { onMount } from 'svelte';
  import Shield from './lib/components/Shield.svelte';
  import { createGameLoopController } from './sim/loop';
  import { createVitalsController } from './sim/vitals';

  const DPS = 8;

  const vitals = createVitalsController();
  const loop = createGameLoopController();

  let vitalsSnapshot = $state(vitals.getSnapshot());

  onMount(() => {
    loop.start();

    const unregister = loop.register('frame', ({ dt }) => {
      vitals.applyIncomingDamage({ amount: DPS * dt });
      vitalsSnapshot = vitals.getSnapshot();
    });

    return () => {
      unregister();
      loop.stop();
    };
  });
</script>

<div class="viewport-frame">
  <main class="game-shell">
    <div class="readout">
      <div>Shield: {vitalsSnapshot.shield}</div>
      <div>HP: {vitalsSnapshot.hp}</div>
    </div>
    <div class="shield-container">
      <Shield />
    </div>
  </main>
</div>

<style>
  .viewport-frame {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: env(safe-area-inset-top, 0px) 12px env(safe-area-inset-bottom, 0px);
  }

  .game-shell {
    width: 100%;
    max-width: 460px;
    min-height: min(860px, calc(100dvh - 24px));
    display: flex;
    flex-direction: column;
    gap: 12px;
    border: 1px solid #1e293b;
    padding: 12px;
  }

  .shield-container {
    margin-top: auto;
    align-self: center;
  }
</style>
