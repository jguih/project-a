<script lang="ts">
  import type { ShieldState } from '../../sim/player-controller.type';
  import AsciiArt from './AsciiArt.svelte';
  import Button from './Button.svelte';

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

<Button onclick={() => onClick?.()}>
  <AsciiArt artPath={areaPath} label="Shield" />
</Button>

<style>
</style>
