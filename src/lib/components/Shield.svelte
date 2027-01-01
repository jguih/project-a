<script lang="ts">
  import type { ShieldState } from '../../sim/player-controller.type';
  import AsciiArt from './AsciiArt.svelte';

  type ShieldProps = {
    onClick?: () => void;
    state: ShieldState;
  };

  const { onClick, state }: ShieldProps = $props();

  let areaPath = $derived.by(() => {
    switch (state) {
      case 'full-reflect':
        return './shield-full-reflect-mode.txt';
      case 'broken':
        return './shield-broken.txt';
      default:
      case 'whole':
        return './shield.txt';
    }
  });
</script>

<button class="shield-btn" data-state={state} onclick={() => onClick?.()}>
  <span class="shield-art">
    <AsciiArt artPath={areaPath} label="Shield" />
  </span>
  <span class="shield-shadow" aria-hidden="true"></span>
</button>

<style>
  .shield-btn {
    appearance: none;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    background: transparent;
    border: none;
    color: inherit;
    font: inherit;
    line-height: inherit;
    cursor: pointer;
    width: fit-content;
  }

  .shield-btn:focus-within {
    outline: none;
  }

  .shield-art {
    display: inline-block;
    transform: translate3d(0, 0, 0);
    filter: drop-shadow(0 5px 4px rgba(0, 0, 0, 0.5));
    transition:
      transform 60ms ease,
      filter 160ms ease,
      opacity 160ms ease;
  }

  .shield-shadow {
    width: 68%;
    height: 10px;
    margin-top: 6px;
    border-radius: 50%;
    background: radial-gradient(
      ellipse at center,
      rgba(0, 0, 0, 0.55) 0%,
      transparent 72%
    );
    transform: scaleX(1);
    opacity: 0.75;
    pointer-events: none;
    transition:
      transform 160ms ease,
      opacity 160ms ease;
  }

  /* Whole: hover lift + tactile press */
  .shield-btn[data-state='whole']:hover .shield-art {
    transform: translate3d(0, -4px, 0);
    filter: drop-shadow(0 10px 6px rgba(0, 0, 0, 0.55));
  }

  .shield-btn[data-state='whole']:hover .shield-shadow {
    transform: scaleX(0.86);
    opacity: 0.55;
  }

  .shield-btn[data-state='whole']:active .shield-art {
    transform: translate3d(0, 2px, 0);
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.65));
    transition-duration: 60ms;
  }

  .shield-btn[data-state='whole']:active .shield-shadow {
    transform: scaleX(1.06);
    opacity: 0.9;
    transition-duration: 60ms;
  }

  .shield-btn[data-state='full-reflect'] .shield-art {
    transform: translate3d(0, -5px, 0);
    filter: drop-shadow(0 12px 7px rgba(0, 0, 0, 0.55))
      drop-shadow(0 0 8px currentColor);
  }

  .shield-btn[data-state='full-reflect'] .shield-shadow {
    transform: scaleX(0.6);
    opacity: 0.42;
  }

  .shield-btn[data-state='full-reflect']:hover .shield-art {
    filter: drop-shadow(0 16px 9px rgba(0, 0, 0, 0.5))
      drop-shadow(0 0 12px currentColor);
  }

  .shield-btn[data-state='full-reflect']:hover .shield-shadow {
    transform: scaleX(0.7);
    opacity: 0.34;
  }

  .shield-btn[data-state='broken'] .shield-art {
    transform: translate3d(0, 4px, 0);
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.45));
    opacity: 0.65;
  }

  .shield-btn[data-state='broken'] .shield-shadow {
    transform: scaleX(1.1);
    opacity: 0.5;
  }
</style>
