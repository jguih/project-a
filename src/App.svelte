<script lang="ts">
  import AsciiLine from './lib/components/AsciiLine.svelte';
  import Shield from './lib/components/Shield.svelte';
  import { createGameLoopController } from './sim/loop';
  import { createVitalsController } from './sim/vitals';

  const vitals = createVitalsController();
  const loop = createGameLoopController();

  let vitalsSnapshot = $state(vitals.getSnapshot());
</script>

<div class="viewport-frame">
  <main class="game-shell">
    <AsciiLine />
    <pre class="ascii">PROJECT A                       LAST RUN 18.4s</pre>
    <AsciiLine char="-" />
    <div class="readout">
      <pre
        class="ascii">SHIELD : {vitalsSnapshot.shield}/{vitalsSnapshot.maxShield}  <span
          class="percent-bar"
          >[{'█'.repeat(12)}] </span>
      </pre>
      <pre class="ascii">HEALTH : {vitalsSnapshot.hp}/{vitalsSnapshot.maxHp}  <span
          class=""
          >[{'█'.repeat(12)}] </span>
      </pre>
    </div>
    <AsciiLine />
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
    min-height: min(860px, calc(100dvh - 24px));
    display: flex;
    flex-direction: column;
    border: 1px solid #1e293b37;
  }

  .shield-container {
    margin-top: auto;
    align-self: center;
  }

  .percent-bar {
    margin-left: auto;
    width: fit-content;
  }
</style>
