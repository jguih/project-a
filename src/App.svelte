<script lang="ts">
  import { onMount } from 'svelte';
  import { asciiArt } from './assets/art/registry';
  import Shield from './lib/components/Shield.svelte';
  import { createVitalsController } from './sim/vitals';

  const DPS = 8;

  const vitals = createVitalsController();
  let vitalsSnapshot = $state(vitals.getVitalsSnapshot());

  onMount(() => {
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      vitals.applyIncomingDamage({ amount: DPS * dt });
      vitalsSnapshot = vitals.getVitalsSnapshot();

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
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
