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
    margin: 0;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: var(--spacing-sm) var(--spacing-md);
    border: 4px double var(--on-bg-border);
  }

  .full-width {
    width: 100%;
  }

  .full-height {
    height: 100%;
  }
</style>
