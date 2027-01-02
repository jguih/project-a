<script lang="ts">
  import { asciiArt } from '../../assets/art/registry';
  import { parseAsciiFrames } from '../ascii';

  export type AsciiArtProps = {
    path: string;
    label: string;
    frameId: string;
  };

  const { path, label, frameId }: AsciiArtProps = $props();
  const rawFramesText = $derived(asciiArt[path]);
  const frames = $derived(parseAsciiFrames(rawFramesText));
  const frame = $derived(frames[frameId]);
</script>

<pre class="ascii-art" role="img" aria-label={label}>{frame.text}</pre>

<style>
  .ascii-art {
    line-height: 1.3;
    white-space: pre;
    font-size: clamp(11px, 3.2vw, 15px);
    user-select: none;
  }
</style>
