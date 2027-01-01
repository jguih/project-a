<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';

  type FloatingIndicatorProps = {
    text: string | number;
    type?: 'shield' | 'health' | 'default';
  } & HTMLAttributes<HTMLSpanElement>;

  const { text, type = 'default', ...props }: FloatingIndicatorProps = $props();

  function createRandomOffsetPath(): string {
    const maxSpreadDeg = 45;
    const halfSpreadRad = (maxSpreadDeg / 2) * (Math.PI / 180);
    const angle = (Math.random() * 2 - 1) * halfSpreadRad; // -75° to +75°

    const distance = 20 + Math.random() * 20;
    const endX = Math.cos(angle) * distance;
    const endY = Math.sin(angle) * distance;

    const arcLift = 8 + Math.random() * 8;
    const ctrlX = endX * 0.5;
    const ctrlY = endY * 0.5 - arcLift;

    return `path('M 0 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}')`;
  }

  const offsetPath = createRandomOffsetPath();
</script>

<span
  {...props}
  style:offset-path={offsetPath}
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
    position: absolute;
    z-index: var(--z-floating-indicators);
    margin-left: 2ch;
    opacity: 0;

    offset-rotate: 0deg;
    animation: floating-indicator-jump 600ms ease-out forwards;
  }

  .shield {
    color: var(--shield);
  }

  .health {
    color: var(--health);
  }

  @keyframes floating-indicator-jump {
    0% {
      offset-distance: 0%;
      opacity: 80%;
    }

    80% {
      opacity: 80%;
    }

    100% {
      offset-distance: 100%;
      opacity: 0;
    }
  }
</style>
