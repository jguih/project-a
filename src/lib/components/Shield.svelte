<script lang="ts">
  export type ShieldProps = {
    glyph: 'S' | '*';
  };

  const { glyph }: ShieldProps = $props();

  const shieldS = String.raw`
 /=========\
|   /===\   |
|  |  S  |  |
 \  \===/  /
  \       /
   \     /
    \   /
     \ /
      V
  `;

  const shieldAsterisk = String.raw`
 /=========\
|   /===\   |
|  |  *  |  |
 \  \===/  /
  \       /
   \     /
    \   /
     \ /
      V
  `;
</script>

<pre class="ascii-shield">
  {#if glyph === 'S'}
    {shieldS}
  {:else}
    {shieldAsterisk}
  {/if}
</pre>
