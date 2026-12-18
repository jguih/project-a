<script lang="ts">
  import { asciiArt } from '../../assets/art/registry';
  import { parseAsciiArt } from '../ascii';

  export type AsciiArtProps = {
    artPath: string;
    label: string;
  };

  const { artPath, label }: AsciiArtProps = $props();
  const artText = $derived(asciiArt[artPath]);
  const parsedArt = $derived(parseAsciiArt(artText));
</script>

<pre class="ascii" role="img" aria-label={label}>{parsedArt.text}</pre>

<style>
</style>
