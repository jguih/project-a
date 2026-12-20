<script lang="ts">
  import AsciiArt from './AsciiArt.svelte';
</script>

<button class="shield-btn">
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
