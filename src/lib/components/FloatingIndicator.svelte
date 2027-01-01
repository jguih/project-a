<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';

  type FloatingIndicatorProps = {
    text: string | number;
    type?: 'shield' | 'health' | 'default';
  } & HTMLAttributes<HTMLSpanElement>;

  const { text, type = 'default', ...props }: FloatingIndicatorProps = $props();
</script>

<span
  {...props}
  class={[
    'floating-indicator',
    type === 'shield' && 'shield',
    type === 'health' && 'health',
    props.class,
  ]}
>
  {text}
</span>

<style>
  .floating-indicator {
    white-space: nowrap;
    flex-shrink: 0;
    opacity: 0;
    animation: floating-indicator-fade 600ms steps(1, end) forwards;
    background-color: var(--btn-hover-bg);
    padding: 0.1rem 0.2rem;
  }

  .shield {
    color: var(--shield);
  }

  .health {
    color: var(--health);
  }

  @keyframes floating-indicator-fade {
    0% {
      opacity: 1;
    }

    50% {
      opacity: 0.5;
    }

    100% {
      opacity: 0;
    }
  }
</style>
