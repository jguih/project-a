<script lang="ts">
  import AsciiArt from './AsciiArt.svelte';
</script>

<button class="shield">
  <AsciiArt artPath="./shield.txt" label="Central shield" />
</button>

<style>
  .shield {
    display: inline-grid;
    place-items: center;
  }
</style>
