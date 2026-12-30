<script lang="ts">
  import { cubicOut } from 'svelte/easing';
  import { fade, fly } from 'svelte/transition';
  import type {
    EnemyWaveSnapshot,
    EnemyWaveStateSnapshot,
  } from '../../sim/enemy-wave.types';
  import AsciiBar from './AsciiBar.svelte';
  import Card from './Card.svelte';

  type EnemyWaveProps = {
    snapshot: EnemyWaveStateSnapshot;
  };

  let { snapshot }: EnemyWaveProps = $props();
  let waves = $derived.by(() => {
    const maxIndex = snapshot.waves.length - 1;
    const prevIndex = Math.max(snapshot.currentWaveIndex - 1, 0);
    const nextIndex = Math.min(snapshot.currentWaveIndex + 1, maxIndex);

    const prev = snapshot.waves[prevIndex];
    const current = snapshot.currentWave;
    const next = snapshot.waves[nextIndex];

    const waves = {
      prev: prevIndex !== snapshot.currentWaveIndex ? prev : undefined,
      next: nextIndex !== snapshot.currentWaveIndex ? next : undefined,
      current,
    };
    console.warn(waves);
    return waves;
  });
</script>

{#snippet notCurrent(wave: EnemyWaveSnapshot)}
  <ol
    class="non-current-wave-list"
    in:fade={{ duration: 250, easing: cubicOut }}
    out:fade={{ duration: 200, easing: cubicOut }}
  >
    {#each wave.groups as group (group.id)}
      <li>
        [{group.state.activeAmount}x {group.enemy.accronym}]
      </li>
    {/each}
  </ol>
{/snippet}

{#if waves.prev}
  {@render notCurrent(waves.prev)}
{/if}

<Card>
  {#snippet label()}
    <span>
      [ CURRENT WAVE: {snapshot.currentWaveIndex + 1} ({snapshot.currentWave?.zoneName})
      ]
    </span>
  {/snippet}
  <div>
    {#if waves.current}
      <ol
        in:fly={{ duration: 250, easing: cubicOut, y: 50 }}
        out:fly={{ duration: 250, easing: cubicOut, y: -50 }}
      >
        {#each waves.current.groups as group (group.id)}
          <li>
            [{group.state.activeAmount}x {group.enemy.accronym}] {group.state.hp
              .value}/{group.state.hp.maxValue}HP
            <AsciiBar
              value={group.state.attackTimerMs}
              max={group.enemy.attackFrequencyMs}
            />
          </li>
        {/each}
      </ol>
    {/if}
  </div>
</Card>

{#if waves.next}
  {@render notCurrent(waves.next)}
{/if}

<style>
  ol {
    list-style: none;
    margin: var(--spacing-md) 0;
    padding: 0;
    transition: opacity 150ms ease;
  }

  .non-current-wave-list {
    opacity: 80%;

    li {
      margin-left: var(--spacing-lg);
    }
  }
</style>
