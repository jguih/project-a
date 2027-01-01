<script lang="ts">
  import { onMount } from 'svelte';
  import AsciiBar from './lib/components/AsciiBar.svelte';
  import Card from './lib/components/Card.svelte';
  import EnemyWave from './lib/components/EnemyWave.svelte';
  import GameStateDebugger from './lib/components/GameStateDebugger.svelte';
  import Shield from './lib/components/Shield.svelte';
  import ShieldFloatingIndicators from './lib/components/ShieldFloatingIndicators.svelte';
  import UpgradeShop from './lib/components/UpgradeShop.svelte';
  import { composeGameSession } from './sim/orchestration/game-session-composer';
  import type { GameStateSnapshot } from './sim/orchestration/game-session-composer.types';

  const { gameController, getGameStateSnapshot, subscribe } = composeGameSession({
    requestFrame: requestAnimationFrame,
    cancelFrame: cancelAnimationFrame,
  });
  let gameState: GameStateSnapshot = $state.raw(getGameStateSnapshot());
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
  let upgradeShopDialog: HTMLDialogElement | undefined = $state();

  function openUpgradeShop() {
    if (!upgradeShopDialog) return;
    upgradeShopDialog.showModal();
  }

  function handleOnClickShield() {
    gameController.dispatchPlayerAction({ action: 'click-on-shield' });
  }

  onMount(() => {
    const unsub = subscribe((newState) => (gameState = newState));
    gameController.startSimulation();

    const handleUPress = (event: KeyboardEvent) => {
      const key = event.key;

      if (key === 'u' || key === 'U') {
        openUpgradeShop();
      }
    };

    window.addEventListener('keydown', handleUPress);

    return () => {
      unsub();
      gameController.stopSimulation();
      window.removeEventListener('keydown', handleUPress);
    };
  });
</script>

<div class="layout">
  <aside class="debug-panel">
    <GameStateDebugger snapshot={gameState} />
  </aside>

  <UpgradeShop
    snapshot={gameState.upgradeShop}
    playerAttributes={gameState.playerAttributes}
    onBuyUpgrade={(upgradeId) => gameController.buyUpgrade(upgradeId)}
    bind:dialog={upgradeShopDialog}
  />

  <main>
    <section class="actions">
      <div></div>
      <ul class="action-btn-list">
        <li>
          <button class="action-btn" onclick={() => openUpgradeShop()}>
            [U] Upgrades
          </button>
        </li>
        <li>
          <button class="action-btn"> [ESC] Pause </button>
        </li>
      </ul>
    </section>
    <div class="game-grid-container">
      <div class="game-grid-item">
        <Card fullHeight>
          {#snippet label()}
            <span>[ SHIELD ]</span>
          {/snippet}
          <div class="shield-section">
            <p class="text-truncate">[$S] {gameState.wallet.shards}</p>

            <div class="vitals-and-shield-frame">
              <div class="vitals">
                <p class="text-truncate">
                  [SH] {gameState.vitals.shield}/{gameState.vitals.maxShield}
                </p>
                <p class="text-truncate">
                  [HP] {gameState.vitals.hp}/{gameState.vitals.maxHp}
                </p>
                <ShieldFloatingIndicators
                  damageEvents={gameState.vitals.recentDamageEvents.nodes}
                />
              </div>

              <div class="shield-frame">
                <Shield
                  onClick={() => handleOnClickShield()}
                  state={gameState.player.shieldState}
                />
                <div class="shield-charge">
                  <p class="text-truncate">
                    <AsciiBar
                      value={gameState.player.reflectCharge.value}
                      max={gameState.player.reflectCharge.maxValue}
                      width={gameState.player.reflectCharge.maxValue}
                      prefix=""
                      suffix=""
                    />
                  </p>
                  <p class="text-truncate">[SC]</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div class="game-grid-item">
        <EnemyWave snapshot={gameState.enemyWave} />
      </div>
    </div>
  </main>
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: clamp(280px, 28vw, 420px) 1fr;
    width: 100%;
    height: 100dvh;
    overflow: hidden;
    background-color: var(--bg);
  }

  .actions {
    display: flex;
    justify-content: space-between;
  }

  .action-btn {
    width: 100%;
    background-color: transparent;
    text-align: left;
    padding: var(--spacing-md) var(--spacing-lg);

    color: inherit;
  }

  .action-btn-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: var(--spacing-sm);
  }

  .debug-panel {
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    border-right: solid 1px #0000003d;
    background-color: #141414;
  }

  main {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    background-color: var(--bg);
  }

  .game-grid-container {
    display: grid;
    grid-template-columns: clamp(250px, 25vw, 290px) 1fr;
    height: 100%;

    > .game-grid-item {
      padding: var(--spacing-md) var(--spacing-sm);
    }
  }

  .shield-section {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .vitals {
    position: relative;
    inset: 0;
  }

  .vitals-and-shield-frame {
    border-top: 1px solid var(--on-bg-border);
    padding-top: var(--spacing-lg);
  }

  .shield-frame {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md);
    margin: var(--spacing-lg) auto;
  }

  .shield-charge {
    text-align: center;
  }
</style>
