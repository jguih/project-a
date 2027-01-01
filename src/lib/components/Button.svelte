<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type ButtonProps = {
    fullWidth?: boolean;
  } & HTMLButtonAttributes;

  const { fullWidth = false, ...props }: ButtonProps = $props();
</script>

<button {...props} class={[fullWidth && 'full-width', props.class]}>
  <span class="marker" aria-hidden="true">&gt;</span>
  {@render props.children?.()}
</button>

<style>
  button {
    position: relative;
    appearance: none;
    background-color: transparent;
    border: none;
    color: inherit;
    font: inherit;
    line-height: inherit;
    cursor: pointer;
    opacity: 0.8;
    padding: var(--spacing-sm) var(--spacing-md);
    min-width: 0;
    min-height: 0;

    &:focus-within {
      outline: none;
    }

    &:hover,
    &:focus-within {
      background-color: var(--btn-hover-bg);
      opacity: 1;
    }

    &:hover .marker,
    &:focus-within .marker {
      visibility: visible;
    }
  }

  .marker {
    position: absolute;
    right: calc(100% + 0.4ch);
    top: 50%;
    transform: translateY(-50%);
    visibility: hidden;
    pointer-events: none;
    user-select: none;
  }

  .full-width {
    width: 100%;
  }
</style>
