<script lang="ts">
  import AsciiArt from './AsciiArt.svelte';

  type ShieldProps = {
    onClick?: () => void;
  };

  const { onClick }: ShieldProps = $props();
</script>

<button class="shield-btn" onclick={() => onClick?.()}>
  <AsciiArt artPath="./shield.txt" label="Central shield" />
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
