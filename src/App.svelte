<script lang="ts">
  import { onMount } from 'svelte';
  import EnemyGroupAttackTimer from './lib/components/EnemyGroupAttackTimer.svelte';
  import FloatingIndicator from './lib/components/FloatingIndicator.svelte';
  import Shield from './lib/components/Shield.svelte';
  import type { QueueNodeSnapshot } from './sim/data-structure/queue.types';
  import type { EnemyWave } from './sim/enemy-wave.types';
  import { composeGameSession } from './sim/orchestration/game-session-composer';
  import type { GameStateSnapshot } from './sim/orchestration/game-session-composer.types';

  const { gameController, getGameStateSnapshot, subscribe } = composeGameSession({
    requestFrame: requestAnimationFrame,
    cancelFrame: cancelAnimationFrame,
  });
  let gameState: GameStateSnapshot = $state.raw(getGameStateSnapshot());
  let enemyWaves: QueueNodeSnapshot<EnemyWave>[] = $derived(
    gameState.enemyWave.queue.nodes,
  );
  let vitalsDamageEvents = $derived.by(() => {
    const damageEvents = gameState.vitals.recentDamageEvents.nodes.map((n) => n.data);
    const toShield = [];
    const toHp = [];

    for (const event of damageEvents) {
      if (event.target === 'shield') toShield.push(event);
      else toHp.push(event);
    }

    return {
      toShield,
      toHp,
    };
  });

  function prepareCombat() {
    gameController.prepareCombat('zone1');
    gameController.beginCombat();
  }

  function handleOnClickShield() {
    gameController.dispatchPlayerAction({ action: 'click-on-shield' });
  }

  onMount(() => {
    const unsub = subscribe((newState) => (gameState = newState));
    return () => unsub();
  });
</script>

<main>
  <header>
    <span class="text-truncate title">PROJECT A</span>
    <span class="text-truncate meta">
      PHASE: {gameState.phase.phase.current}{gameState.phase.phase.current ===
      'in-combat'
        ? `/${gameState.phase.phase.combatSubphase}`
        : ''}
    </span>
  </header>
  <section class="vitals">
    <fieldset>
      <legend>Stats</legend>
      <p class="text-truncate">[$S] x250</p>
      <p class="text-truncate">
        [SH] {gameState.vitals.shield}/{gameState.vitals.maxShield}
        {#each vitalsDamageEvents.toShield as damageEvent (damageEvent.key)}
          <FloatingIndicator text={damageEvent.resolvedAmount} />
        {/each}
      </p>
      <p class="text-truncate">
        [HP] {gameState.vitals.hp}/{gameState.vitals.maxHp}
        {#each vitalsDamageEvents.toHp as damageEvent (damageEvent.key)}
          <FloatingIndicator text={damageEvent.resolvedAmount} />
        {/each}
      </p>
    </fieldset>
  </section>
  <section>
    <button onclick={() => prepareCombat()}>[BEGIN]</button>
    <button>[RESET]</button>
  </section>
  <section>
    {#if gameState.enemyWave.currentWave}
      <ol>
        {#each gameState.enemyWave.currentWave.groups as group (group.id)}
          <li>
            [{group.state.activeAmount}x {group.enemy.accronym}] {group.state.hp}/{group
              .state.maxHp}HP <EnemyGroupAttackTimer
              attackTimerMs={group.state.attackTimerMs}
              attackFrequencyMs={group.enemy.attackFrequencyMs}
            />
          </li>
        {/each}
      </ol>
    {/if}
    {#each enemyWaves as wave (wave.id)}
      <ol>
        {#each wave.data.groups as group (group.id)}
          <li>
            [{group.state.activeAmount}x {group.enemy.accronym}] {group.state.hp}/{group
              .state.maxHp}HP
          </li>
        {/each}
      </ol>
    {/each}
  </section>
  <div class="shield-frame">
    <Shield onClick={() => handleOnClickShield()} />
    <p class="text-truncate">
      {gameState.player.shieldThornsThreshold.value}/{gameState.player
        .shieldThornsThreshold.maxValue}
    </p>
  </div>
</main>

<style>
  main {
    width: var(--content-width);
    height: 100dvh;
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
