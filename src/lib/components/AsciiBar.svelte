<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';

  type RoundingMode = 'floor' | 'ceil' | 'round';

  type AsciiBarProps = {
    value: number;
    max: number;
    width?: number;
    fillChar?: string;
    emptyChar?: string;
    prefix?: string;
    suffix?: string;
    rounding?: RoundingMode;
    class?: HTMLAttributes<HTMLElement>['class'];
  };

  const {
    value,
    max,
    width = 8,
    fillChar = '#',
    emptyChar = '-',
    prefix = '[',
    suffix = ']',
    rounding = 'floor',
    ...props
  }: AsciiBarProps = $props();

  const bar = $derived.by(() => {
    const safeWidth = Number.isFinite(width) ? Math.max(1, Math.floor(width)) : 1;
    const ratio =
      Number.isFinite(value) && Number.isFinite(max) && max > 0
        ? Math.min(1, Math.max(0, value / max))
        : 0;

    const scaled = ratio * safeWidth;
    const rawFilled =
      rounding === 'ceil'
        ? Math.ceil(scaled)
        : rounding === 'round'
          ? Math.round(scaled)
          : Math.floor(scaled);
    const filled = Math.min(safeWidth, Math.max(0, rawFilled));
    const empty = safeWidth - filled;

    return `${fillChar.repeat(filled)}${emptyChar.repeat(empty)}`;
  });
</script>

<span class={['ascii-bar', props.class]}>
  {prefix}{bar}{suffix}
</span>

<style>
  .ascii-bar {
    white-space: pre;
  }
</style>
