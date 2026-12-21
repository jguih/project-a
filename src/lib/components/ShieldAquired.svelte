<script lang="ts">
  import { fade, scale } from 'svelte/transition';
  import Shield from './Shield.svelte';

  let {
    name = 'IRONBARK SHIELD',
    description = 'Long description',
  }: { name?: string; description?: string } = $props();

  const glints = [
    { char: '*', x: '-11ch', y: '-3.5em', delay: '40ms' },
    { char: '+', x: '11ch', y: '-3em', delay: '70ms' },
    { char: '·', x: '-13ch', y: '1.5em', delay: '90ms' },
    { char: '*', x: '12ch', y: '2em', delay: '50ms' },
    { char: '╱', x: '8ch', y: '-4.2em', delay: '60ms' },
    { char: '╲', x: '-8ch', y: '-4.2em', delay: '80ms' },
  ];

  function typewriter(
    node: HTMLElement,
    {
      text,
      delay = 0,
      duration = 500,
    }: { text: string; delay?: number; duration?: number },
  ) {
    return {
      delay,
      duration,
      tick: (t: number) => {
        node.textContent = text.slice(0, Math.trunc(text.length * t));
      },
    };
  }
</script>

<div class="shield-card">
  <div class="shield-frame">
    <Shield />
    {#each glints as g}
      <span
        class="glint"
        aria-hidden="true"
        style:--tx={g.x}
        style:--ty={g.y}
        style:animation-delay={g.delay}
      >
        {g.char}
      </span>
    {/each}
  </div>

  <p class="title" in:scale={{ delay: 800, duration: 400, start: 1.2 }}>
    {name}
  </p>

  <div class="description">
    <div class="divider" in:fade={{ delay: 1800, duration: 300 }}></div>

    <div class="description-body">
      <p class="ghost" aria-hidden="true">{description}</p>
      <p class="live">
        <span in:typewriter={{ text: description, delay: 2000, duration: 500 }}
        ></span><span class="cursor" aria-hidden="true">▌</span>
      </p>
    </div>
  </div>
</div>

<style>
  .shield-card {
    min-width: 86ch;
    min-height: 90%;
    margin: auto auto;
    display: flex;
    flex-direction: column;
  }

  .shield-frame {
    position: relative;
    display: grid;
    place-items: center;
    will-change: transform, filter, opacity;
    animation: shield-descend 1200ms linear both;
  }

  @keyframes shield-descend {
    0% {
      opacity: 0;
      transform: translate3d(0, -240px, 0);
      filter: drop-shadow(0 0 22px currentColor) brightness(2.2);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    12% {
      opacity: 1;
      transform: translate3d(0, 12px, 0);
      filter: drop-shadow(0 0 22px currentColor) brightness(2.2);
    }
    24% {
      transform: translate3d(0, 12px, 0);
      filter: drop-shadow(0 0 14px currentColor) brightness(1.6);
    }
    32% {
      transform: translate3d(0, 12px, 0);
      filter: drop-shadow(0 0 6px currentColor) brightness(1.2);
    }
    56% {
      transform: translate3d(0, 0, 0);
      filter: drop-shadow(0 0 0 transparent) brightness(1);
    }
    100% {
      transform: translate3d(0, 0, 0);
      filter: drop-shadow(0 0 0 transparent) brightness(1);
    }
  }

  .glint {
    position: absolute;
    pointer-events: none;
    opacity: 0;
    transform: translate3d(0, 140px, 0);
    animation: glint-burst 480ms forwards;
  }

  @keyframes glint-burst {
    0% {
      opacity: 1;
      transform: translate3d(0, 140px, 0);
    }
    100% {
      opacity: 0;
      transform: translate3d(var(--tx), calc(140px + var(--ty)), 0);
    }
  }

  .title {
    align-self: center;
    margin: var(--spacing-lg);
    letter-spacing: 0.14em;
    text-indent: 0.14em;
  }

  .description {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }

  .divider {
    border-top: 6px double var(--on-bg-border);
  }

  .description-body {
    padding: var(--spacing-md);
    display: grid;
  }

  .ghost,
  .live {
    grid-area: 1 / 1;
    margin: 0;
  }

  .ghost {
    visibility: hidden;
  }

  .cursor {
    display: inline-block;
    margin-left: 0.15ch;
    opacity: 0;
    animation: cursor-blink 650ms steps(1, end) 2000ms infinite;
  }

  @keyframes cursor-blink {
    0%,
    49% {
      opacity: 1;
    }
    50%,
    100% {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shield-frame,
    .glint,
    .cursor {
      animation: none;
    }

    .shield-frame {
      opacity: 1;
      transform: none;
      filter: none;
    }
  }
</style>
