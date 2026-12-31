<script lang="ts">
  import type { ShieldState } from '../../sim/player-controller.type';
  import AsciiArt from './AsciiArt.svelte';

  type ShieldProps = {
    onClick?: () => void;
    state: ShieldState;
  };

  const { onClick, state }: ShieldProps = $props();

  let areaPath = $derived.by(() => {
    switch (state) {
      case 'full-reflect':
        return './shield-full-reflect-mode.txt';
      case 'broken':
        return './shield-broken.txt';
      default:
      case 'whole':
        return './shield.txt';
    }
  });
</script>

<button class="shield-btn" onclick={() => onClick?.()}>
  <AsciiArt artPath={areaPath} label="Shield" />
</button>

<style>
  .shield-btn {
    appearance: none;
    background: transparent;
    border: none;
    color: inherit;
    font: inherit;
    line-height: inherit;
    cursor: pointer;

    width: fit-content;

    &:hover {
      font-weight: bold;
      color: var(--shield-hover);
    }

    &:focus-within {
      outline: none;
    }
  }
</style>
