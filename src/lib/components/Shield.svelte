<script lang="ts">
  import AsciiArt from './AsciiArt.svelte';

  type ShieldProps = {
    onClick?: () => void;
    fullReflectModeActive: boolean;
  };

  const { onClick, fullReflectModeActive }: ShieldProps = $props();

  let areaPath = $derived.by(() => {
    return fullReflectModeActive ? './shield-full-reflect-mode.txt' : './shield.txt';
  });
</script>

<button class="shield-btn" onclick={() => onClick?.()}>
  <AsciiArt artPath={areaPath} label="Central shield" />
</button>

<style>
  .shield-btn {
    width: fit-content;

    &:hover {
      font-weight: bold;
      color: var(--shield-hover);
    }
  }
</style>
