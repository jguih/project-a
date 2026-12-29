<!-- GameStateDebugger.svelte -->
<script lang="ts">
  import { type ResourcePoolSnapshot } from '../../sim/common/resource-pool';
  import { type EnemyGroupSnapshot } from '../../sim/enemy-wave.types';
  import type { GameStateSnapshot } from '../../sim/orchestration/game-session-composer.types';

  let { snapshot }: { snapshot: GameStateSnapshot } = $props();
</script>

{#snippet pool(label: string, p: ResourcePoolSnapshot)}
  <div>
    <strong>{label}:</strong>
    {p.value} / {p.maxValue}
    <span class="muted">
      (lastValueDt: {p.lastValueDt ?? 'null'}, lastMaxValueDt: {p.lastMaxValueDt ??
        'null'})
    </span>
  </div>
{/snippet}

{#snippet enemyGroup(group: EnemyGroupSnapshot, startOpen: boolean)}
  <details open={startOpen}>
    <summary>
      {group.enemy.accronym} ({group.state.activeAmount}/{group.amount}) — {group.id}
    </summary>
    <div class="block">
      <div><strong>id:</strong> {group.id}</div>
      <div>
        <strong>activeAmount / amount:</strong>
        {group.state.activeAmount} / {group.amount}
      </div>
      <div>
        <strong>attackTimerMs:</strong>
        {group.state.attackTimerMs.toFixed(1)} / {group.enemy.attackFrequencyMs} ms
      </div>
      {@render pool('hp', group.state.hp)}
      <div>
        <strong>enemy:</strong>
        {group.enemy.accronym} | dmg: {group.enemy.baseDamage} | baseHp: {group.enemy
          .baseHp} | freq: {group.enemy.attackFrequencyMs} ms
      </div>
    </div>
  </details>
{/snippet}

<div class="debugger">
  <details open>
    <summary><strong>GameStateSnapshot</strong></summary>

    <div class="block">
      <details open>
        <summary><strong>Vitals</strong></summary>
        <div class="block">
          <div>
            <strong>shield:</strong>
            {snapshot.vitals.shield} / {snapshot.vitals.maxShield}
          </div>
          <div>
            <strong>hp:</strong>
            {snapshot.vitals.hp} / {snapshot.vitals.maxHp}
          </div>

          <details>
            <summary>
              recentDamageEvents (size: {snapshot.vitals.recentDamageEvents.size},
              isEmpty: {snapshot.vitals.recentDamageEvents.isEmpty})
            </summary>
            <div class="block">
              {#each snapshot.vitals.recentDamageEvents.nodes as node (node.id)}
                <div class="item">
                  <div>
                    <strong>#{node.index}</strong> ({node.id})
                    {#if node.isHead}<span class="tag">HEAD</span>{/if}
                    {#if node.isTail}<span class="tag">TAIL</span>{/if}
                    {#if node.hasNext}<span class="tag">HAS_NEXT</span>{/if}
                  </div>
                  <code>{JSON.stringify(node.data)}</code>
                </div>
              {:else}
                <div class="muted">Empty</div>
              {/each}
            </div>
          </details>
        </div>
      </details>

      <details open>
        <summary>
          <strong>Player</strong>
          <span class="muted">({snapshot.player.shieldState})</span>
        </summary>
        <div class="block">
          <div><strong>shieldState:</strong> {snapshot.player.shieldState}</div>
          <div>
            <strong>fullReflectTimerMs:</strong>
            {snapshot.player.fullReflectTimerMs.toFixed(1)} ms
          </div>
          <div>
            <strong>brokenStateTimerMs:</strong>
            {snapshot.player.brokenStateTimerMs.toFixed(1)} ms
          </div>
          {@render pool('reflectCharge', snapshot.player.reflectCharge)}
        </div>
      </details>

      <details open>
        <summary>
          <strong>Enemy Wave</strong>
          <span class="muted">(Max: {snapshot.enemyWave.maxReachedZone})</span>
        </summary>
        <div class="block">
          <details open>
            <summary>
              currentWave: {snapshot.enemyWave.currentWave?.id ?? 'null'} ({snapshot
                .enemyWave.currentWave?.zoneId})
            </summary>
            <div class="block">
              {#if snapshot.enemyWave.currentWave}
                {#each snapshot.enemyWave.currentWave.groups as group (group.id)}
                  {@render enemyGroup(group, true)}
                {:else}
                  <div class="muted">No groups</div>
                {/each}
              {:else}
                <div class="muted">null</div>
              {/if}
            </div>
          </details>

          <details>
            <summary>
              nextWaves ({snapshot.enemyWave.nextWaves.length})
            </summary>
            <div class="block">
              {#each snapshot.enemyWave.nextWaves as wave (wave.id)}
                <details>
                  <summary>
                    {wave.id} ({wave.groups.length} groups, {wave.zoneId})
                  </summary>
                  <div class="block">
                    {#each wave.groups as group (group.id)}
                      {@render enemyGroup(group, false)}
                    {:else}
                      <div class="muted">No groups</div>
                    {/each}
                  </div>
                </details>
              {:else}
                <div class="muted">Empty</div>
              {/each}
            </div>
          </details>
        </div>
      </details>
    </div>

    <div class="block">
      <details open>
        <summary><strong>Wallet</strong></summary>
        <div class="block">
          {#each Object.entries(snapshot.wallet) as entry}
            <div>
              <strong>{entry[0]}:</strong>
              {entry[1]}
            </div>
          {/each}
        </div>
      </details>

      <details open>
        <summary>
          <strong>Upgrade Shop</strong>
          <span class="muted">({snapshot.upgradeShop.length})</span>
        </summary>
        <div class="block">
          {#each snapshot.upgradeShop as item (item.id)}
            <details open>
              <summary>
                {item.id} ({item.boughtTier}/{item.maxTier})
                <span class="tag">{item.status}</span>
              </summary>
              <div class="block">
                <div><strong>id:</strong> {item.id}</div>
                <div><strong>stat:</strong> {item.stat}</div>
                <div><strong>status:</strong> {item.status}</div>
                <div>
                  <strong>tier:</strong>
                  {item.boughtTier} / {item.maxTier}
                </div>
                {#if item.status !== 'maxed'}
                  <div>
                    <strong>price:</strong>
                    {item.price.amount}
                    {item.price.currencyId}
                  </div>
                  <div>
                    <strong>effect:</strong>
                    flat: {item.effect.flat ?? '-'} | mult: {item.effect.mult ?? '-'}
                  </div>
                {/if}
              </div>
            </details>
          {:else}
            <div class="muted">Empty</div>
          {/each}
        </div>
      </details>
    </div>
  </details>
</div>

<style>
  .debugger {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    line-height: 1.5;
    padding: 8px;
    border: 1px solid #444;
    background: #141414;
    color: #e6e6e6;
  }

  summary {
    cursor: pointer;
    user-select: none;
  }

  .block {
    margin-left: 12px;
    padding-left: 8px;
    border-left: 1px solid #333;
  }

  .item {
    padding: 4px 0;
    border-bottom: 1px dashed #2a2a2a;
  }

  .item:last-child {
    border-bottom: none;
  }

  .muted {
    color: #888;
  }

  .tag {
    margin-left: 4px;
    padding: 0 4px;
    font-size: 10px;
    border: 1px solid #555;
    border-radius: 3px;
  }
</style>
