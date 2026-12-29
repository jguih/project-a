<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  type CardProps = {
    label: Snippet;
    fullWidth?: boolean;
    fullHeight?: boolean;
  } & HTMLAttributes<HTMLFieldSetElement>;

  const {
    label,
    fullHeight = false,
    fullWidth = false,
    ...props
  }: CardProps = $props();
</script>

<fieldset class={[fullHeight && 'full-height', fullWidth && 'full-width', props.class]}>
  <legend>{@render label()}</legend>
  {@render props.children?.()}
</fieldset>

<style>
  fieldset {
    padding: var(--spacing-sm);
    margin: 0 var(--spacing-md);

    border: var(--border-width) solid var(--on-bg-border);

    legend {
      background-color: var(--on-bg-border);
    }
  }

  .full-width {
    width: 100%;
  }

  .full-height {
    height: 100%;
  }
</style>
