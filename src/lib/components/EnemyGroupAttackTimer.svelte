<script lang="ts">
  type EnemyGroupAttackTimerProps = {
    attackTimerMs: number;
    attackFrequencyMs: number;
    width?: number;
  };

  const {
    attackTimerMs,
    attackFrequencyMs,
    width = 8,
  }: EnemyGroupAttackTimerProps = $props();

  const bar = $derived.by(() => {
    const safeWidth = Math.max(1, Math.floor(width));
    const safeAttackFrequencyMs = Math.max(1, attackFrequencyMs);
    const ratio =
      attackFrequencyMs > 0
        ? Math.min(1, Math.max(0, attackTimerMs / safeAttackFrequencyMs))
        : 0;
    const filled = Math.floor(ratio * safeWidth);
    const empty = safeWidth - filled;

    return `${'#'.repeat(filled)}${'-'.repeat(empty)}`;
  });
</script>

<span class="attack-timer">[{bar}]</span>
