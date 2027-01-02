<script lang="ts">
  import type { ShieldState } from '../../sim/player-controller.type';
  import AsciiArt from './AsciiArt.svelte';
  import Button from './Button.svelte';

  type ShieldProps = {
    onClick?: () => void;
    shieldState: ShieldState;
  };

  const { onClick, shieldState }: ShieldProps = $props();
  let isHovered = $state(false);
  let isActive = $state(false);
  let { path, frameId } = $derived.by(() => {
    if (shieldState === 'broken') {
      return {
        path: './shield-broken.txt',
        frameId: 'shield-broken',
      };
    }

    if (shieldState === 'full-reflect') {
      return {
        path: './shield-full-reflect.txt',
        frameId: 'shield-full-reflect',
      };
    }

    return {
      path: './shield-whole.txt',
      frameId: isActive
        ? 'shield-whole-active'
        : isHovered
          ? 'shield-whole-hover'
          : 'shield-whole',
    };
  });
</script>

<Button
  onclick={() => onClick?.()}
  onpointerenter={(e) => {
    if (e.pointerType === 'mouse') isHovered = true;
  }}
  onpointerleave={() => {
    isHovered = false;
    isActive = false;
  }}
  onpointerdown={(e) => {
    if (e.button === 0) isActive = true;
  }}
  onpointerup={() => (isActive = false)}
  onpointercancel={() => (isActive = false)}
>
  <AsciiArt {path} {frameId} label="Shield" />
</Button>

<style>
</style>
