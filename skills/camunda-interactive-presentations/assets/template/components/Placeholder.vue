<script setup lang="ts">
/**
 * Marks where a real image still has to go. Search the deck for "<Placeholder" to
 * find every slot left to fill before you present.
 */
defineProps<{ label: string; note?: string; height?: string }>()
</script>

<template>
  <div class="placeholder" :style="{ height: height || '100%' }">
    <span class="xs" style="text-transform:uppercase;letter-spacing:.02em">Image placeholder</span>
    <strong style="background:none;color:var(--text)">{{ label }}</strong>
    <span v-if="note" class="xs">{{ note }}</span>
  </div>
</template>
