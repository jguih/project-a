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

<pre class="ascii-art" role="img" aria-label={label}>{parsedArt.text}</pre>

<style>
  .ascii-art {
    line-height: 1.3;
    white-space: pre;
    font-size: clamp(11px, 3.2vw, 15px);
    user-select: none;
  }
</style>
