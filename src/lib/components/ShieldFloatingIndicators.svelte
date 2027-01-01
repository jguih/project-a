<script lang="ts">
  import type { QueueNodeSnapshot } from '../../sim/data-structure/queue.types';
  import type { VitalsDamageEvent } from '../../sim/vitals.types';
  import FloatingIndicator from './FloatingIndicator.svelte';

  type ShieldFloatingIndicatorsProps = {
    damageEvents: QueueNodeSnapshot<VitalsDamageEvent>[];
  };

  const { damageEvents }: ShieldFloatingIndicatorsProps = $props();
</script>

<div class="damage-events-frame">
  {#each damageEvents as damageEvent (damageEvent.id)}
    <FloatingIndicator
      text={damageEvent.data.resolvedAmount}
      type={damageEvent.data.target === 'shield' ? 'shield' : 'default'}
    />
  {/each}
</div>

<style>
  .damage-events-frame {
    position: absolute;
    left: 120px;
    bottom: -5px;
    height: 5ch;
    overflow: hidden;

    font-size: var(--font-size-md);
    z-index: var(--z-floating-indicators);

    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: flex-start;
    pointer-events: none;
    user-select: none;
  }
</style>
