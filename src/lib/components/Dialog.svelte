<script lang="ts">
  type DialogProps = {
    open: boolean;
  };

  const { open = false }: DialogProps = $props();
</script>

<dialog {open}></dialog>
