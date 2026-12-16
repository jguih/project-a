<script lang="ts">
    import { onMount } from 'svelte';
  import Shield from './lib/components/Shield.svelte';
  import { createVitalsController } from './sim/vitals';

  const DPS = 18;

  const vitals = createVitalsController();
  let vitalsSnapshot = $state(vitals.getVitalsSnapshot());
  let bashFlashTimer = $state(0);

  onMount(() => {
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (bashFlashTimer > 0) {
        bashFlashTimer = Math.max(0, bashFlashTimer - dt);
      }

      vitals.applyIncomingDamage({ amount: DPS * dt });
      vitalsSnapshot = vitals.getVitalsSnapshot();

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  });
</script>

<main>
  <Shield glyph="S" />

  <div class="readout">
    <div>Shield: {vitalsSnapshot.shield}</div>
    <div>HP: {vitalsSnapshot.hp}</div>
  </div>
</main>
