<script lang="ts">
  type FloatingIndicatorProps = {
    text: string | number;
  };

  const { text }: FloatingIndicatorProps = $props();
</script>

<span class="floating-indicator">{text}</span>

<style>
  .floating-indicator {
    position: absolute;
    z-index: var(--z-floating-indicators);
    margin-left: 2ch;
    opacity: 0;

    offset-path: path('M 0 0 Q 10 -12, 25 5');
    offset-rotate: 0deg;
    animation: floating-indicator-jump 600ms ease-out forwards;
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
