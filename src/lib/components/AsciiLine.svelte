<script lang="ts">
  type AsciiLineProps = {
    char?: '=' | '-';
  };

  const { char = '=' }: AsciiLineProps = $props();
  const length = 46;
</script>

<span
  class="ascii-base ascii-container ascii-line"
  role="img"
  aria-label="Division line"
>
  {char.repeat(length)}
</span>

<style>
  .ascii-line {
    white-space: nowrap;
  }
</style>
