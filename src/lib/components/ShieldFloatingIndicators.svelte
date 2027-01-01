<script lang="ts">
  import type { QueueNodeSnapshot } from '../../sim/data-structure/queue.types';
  import type { VitalsDamageEvent } from '../../sim/vitals.types';
  import FloatingIndicator from './FloatingIndicator.svelte';

  type ShieldFloatingIndicatorsProps = {
    damageEvents: QueueNodeSnapshot<VitalsDamageEvent>[];
  };

  const { damageEvents }: ShieldFloatingIndicatorsProps = $props();
</script>

<div class={['damage-events-frame']}>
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
    max-width: 0;
    max-height: 0;
    left: 100px;
    top: 10px;

    font-size: var(--font-size-lg);
  }
</style>
