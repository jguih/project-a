<script lang="ts">
  type AsciiLineProps = {
    char?: '=' | '-';
  };

  const { char = '=' }: AsciiLineProps = $props();
  const length = 46;
</script>

<pre class="ascii" role="img" aria-label="Division line">{char.repeat(length)}</pre>
