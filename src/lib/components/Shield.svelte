<script lang="ts">
  import type { ShieldState } from '../../sim/player-controller.type';
  import AsciiArt from './AsciiArt.svelte';
  import Button from './Button.svelte';

  type ShieldProps = {
    onClick?: () => void;
    shieldState: ShieldState;
  };

  type BurstParticle = {
    id: number;
    char: string;
    tx: number;
    ty: number;
    duration: number;
  };

  const BURST_GLYPHS = ['*', '+', '.', 'x'] as const;
  const BURST_CONFIG = {
    count: 10,
    minDistancePx: 18,
    maxDistancePx: 44,
    minDurationMs: 220,
    maxDurationMs: 360,
  } as const;

  const { onClick, shieldState }: ShieldProps = $props();
  let isHovered = $state(false);
  let isActive = $state(false);
  let nextParticleId = 0;
  let particles = $state<BurstParticle[]>([]);

  let { path, frameId } = $derived.by(() => {
    if (shieldState === 'broken') {
      return {
        path: './shield-broken.txt',
        frameId: 'shield-broken',
      };
    }

    if (shieldState === 'full-reflect') {
      return {
        path: './shield-full-reflect.txt',
        frameId: 'shield-full-reflect',
      };
    }

    return {
      path: './shield-whole.txt',
      frameId: isActive
        ? 'shield-whole-active'
        : isHovered
          ? 'shield-whole-hover'
          : 'shield-whole',
    };
  });

  function spawnBurst() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const batch: BurstParticle[] = [];

    for (let i = 0; i < BURST_CONFIG.count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance =
        BURST_CONFIG.minDistancePx +
        Math.random() * (BURST_CONFIG.maxDistancePx - BURST_CONFIG.minDistancePx);
      const duration =
        BURST_CONFIG.minDurationMs +
        Math.random() * (BURST_CONFIG.maxDurationMs - BURST_CONFIG.minDurationMs);

      batch.push({
        id: nextParticleId++,
        char: BURST_GLYPHS[Math.floor(Math.random() * BURST_GLYPHS.length)] ?? '*',
        tx: Math.round(Math.cos(angle) * distance),
        ty: Math.round(Math.sin(angle) * distance),
        duration: Math.round(duration),
      });
    }

    particles = [...particles, ...batch];
  }

  function removeParticle(id: number) {
    particles = particles.filter((p) => p.id !== id);
  }
</script>

<Button
  onclick={() => onClick?.()}
  onpointerenter={(e) => {
    if (e.pointerType === 'mouse') isHovered = true;
  }}
  onpointerleave={() => {
    isHovered = false;
    isActive = false;
  }}
  onpointerdown={(e) => {
    if (e.button !== 0) return;
    isActive = true;
    if (shieldState === 'whole') spawnBurst();
  }}
  onpointerup={() => (isActive = false)}
  onpointercancel={() => (isActive = false)}
>
  <span class="shield-stage" data-state={shieldState}>
    <AsciiArt {path} {frameId} label="Shield" />
    <span class="burst-origin" aria-hidden="true">
      {#each particles as p (p.id)}
        <span
          class="glyph"
          style:--tx="{p.tx}px"
          style:--ty="{p.ty}px"
          style:--duration="{p.duration}ms"
          onanimationend={() => removeParticle(p.id)}
        >
          {p.char}
        </span>
      {/each}
    </span>
  </span>
</Button>

<style>
  .shield-stage {
    position: relative;
    display: block;

    --burst-x: 50%;
    --burst-y: 100%;
    --burst-offset-x: 0px;
    --burst-offset-y: -25px;
  }

  .shield-stage[data-state='full-reflect'] {
    text-shadow:
      0 0 4px currentColor,
      0 0 10px currentColor;
  }

  .burst-origin {
    position: absolute;
    left: calc(var(--burst-x) + var(--burst-offset-x));
    top: calc(var(--burst-y) + var(--burst-offset-y));
    width: 0;
    height: 0;
    pointer-events: none;
    user-select: none;
    z-index: 1;
  }

  /* Uncomment to see burst origin */
  /* .burst-origin::before {
    content: '';
    position: absolute;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: red;
    transform: translate(-50%, -50%);
  } */

  .glyph {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 1;
    color: currentColor;
    will-change: transform, opacity;
    animation: glyph-burst var(--duration) cubic-bezier(0.16, 1, 0.3, 1) forwards;

    text-shadow:
      0 0 4px currentColor,
      0 0 10px currentColor;
  }

  @keyframes glyph-burst {
    0% {
      opacity: 1;
      transform: translate(-50%, -50%) translate3d(0, 0, 0);
    }

    70% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      transform: translate(-50%, -50%) translate3d(var(--tx), var(--ty), 0);
    }
  }
</style>
