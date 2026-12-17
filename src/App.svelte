<script lang="ts">
  import { onMount } from 'svelte';
  import { asciiArt } from './assets/art/registry';
  import Shield from './lib/components/Shield.svelte';
  import { createGameLoopController } from './sim/loop';
  import { createVitalsController } from './sim/vitals';

  const DPS = 8;

  const vitals = createVitalsController();
  const loop = createGameLoopController();

  let vitalsSnapshot = $state(vitals.getVitalsSnapshot());

  onMount(() => {
    loop.start();

    const unregister = loop.register('frame', ({ dt, frameId }) => {
      vitals.applyIncomingDamage({ amount: DPS * dt });
      vitalsSnapshot = vitals.getVitalsSnapshot();
    });

    return () => {
      unregister();
      loop.stop();
    };
  });
</script>

<main>
  <Shield />

  <div class="readout">
    <div>Shield: {vitalsSnapshot.shield}</div>
    <div>HP: {vitalsSnapshot.hp}</div>
  </div>

  <pre>--------------------------</pre>

  <pre>
    {JSON.stringify(asciiArt, null, 2)}
  </pre>
</main>
