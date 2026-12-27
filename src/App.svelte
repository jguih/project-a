<script lang="ts">
  import { onMount } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { slide } from 'svelte/transition';
  import EnemyGroupAttackTimer from './lib/components/EnemyGroupAttackTimer.svelte';
  import FloatingIndicator from './lib/components/FloatingIndicator.svelte';
  import GameStateDebugger from './lib/components/GameStateDebugger.svelte';
  import Shield from './lib/components/Shield.svelte';
  import type { EnemyWaveSnapshot } from './sim/enemy-wave.types';
  import { composeGameSession } from './sim/orchestration/game-session-composer';
  import type { GameStateSnapshot } from './sim/orchestration/game-session-composer.types';

  const { gameController, getGameStateSnapshot, subscribe } = composeGameSession({
    requestFrame: requestAnimationFrame,
    cancelFrame: cancelAnimationFrame,
  });
  let gameState: GameStateSnapshot = $state.raw(getGameStateSnapshot());
  let nextWaves: EnemyWaveSnapshot[] = $derived(
    gameState.enemyWave.nextWaves.slice(0, 2),
  );
  const visibleWaves = $derived([
    ...(gameState.enemyWave.currentWave
      ? [{ wave: gameState.enemyWave.currentWave, isCurrent: true }]
      : []),
    ...nextWaves.map((wave) => ({ wave, isCurrent: false })),
  ]);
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

  function handleOnClickShield() {
    gameController.dispatchPlayerAction({ action: 'click-on-shield' });
  }

  onMount(() => {
    const unsub = subscribe((newState) => (gameState = newState));
    gameController.startSimulation();

    return () => {
      unsub();
      gameController.stopSimulation();
    };
  });
</script>

<main>
  <header>
    <span class="text-truncate title">PROJECT A</span>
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
    <fieldset>
      <legend>{gameState.enemyWave.currentWave?.zoneName}</legend>
      {#each visibleWaves as { wave, isCurrent } (wave.id)}
        <fieldset class="wave" class:next-waves={!isCurrent}>
          <legend>{wave.id}</legend>
          <ol
            in:slide={{ duration: 250, easing: cubicOut }}
            out:slide={{ duration: 200, easing: cubicOut }}
          >
            {#each wave.groups as group (group.id)}
              <li>
                [{group.state.activeAmount}x {group.enemy.accronym}] {group.state.hp
                  .value}/{group.state.hp.maxValue}HP
                {#if isCurrent}
                  <EnemyGroupAttackTimer
                    attackTimerMs={group.state.attackTimerMs}
                    attackFrequencyMs={group.enemy.attackFrequencyMs}
                  />
                {/if}
              </li>
            {/each}
          </ol>
        </fieldset>
      {/each}
    </fieldset>
  </section>
  <div class="shield-frame">
    <Shield
      onClick={() => handleOnClickShield()}
      state={gameState.player.shieldState}
    />
    <p class="text-truncate shield-charge">
      [RC] {gameState.player.reflectCharge.value}/{gameState.player.reflectCharge
        .maxValue}
    </p>
  </div>
  <div>
    <GameStateDebugger snapshot={gameState} />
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
  }

  fieldset {
    padding: var(--spacing-sm);
    margin: 0 var(--spacing-md);

    border: var(--border-width) solid var(--on-bg-border);

    legend {
      background-color: var(--on-bg-border);
    }
  }

  .wave {
    margin: var(--spacing-lg) var(--spacing-md);
  }

  .shield-frame {
    display: block;
    width: fit-content;
    margin: var(--spacing-lg) auto;

    .shield-charge {
      text-align: center;
      margin-top: var(--spacing-md);
    }
  }

  ol {
    list-style: none;
    margin: 6px 0;
    padding: 0;
    transition: opacity 150ms ease;
  }

  .next-waves {
    opacity: 70%;
  }
</style>
