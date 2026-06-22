<script setup>
defineProps({
  grid: { default: () => [] },
  mode: { default: "dark" },
});
</script>

<template>
  <div class="grid grid-cols-2 gap-0.5 h-[1.375rem]">
    <div
      v-for="i in 8"
      :key="i"
      :class="[
        'relative size-1.5 min-w-1.5 rounded-full',
        grid[i - 1]
          ? mode === 'dark'
            ? 'before:absolute before:size-full before:z-10 before:top-0 before:left-0 before:rounded-full before:bg-gradient-to-br before:from-neutral-700 before:to-neutral-900 after:absolute after:size-full after:rounded-full after:bg-black after:top-0.5 after:left-0 after:z-0'
            : 'before:absolute before:size-full before:z-10 before:top-0 before:left-0 before:rounded-full before:bg-gradient-to-br before:from-white/15 before:to-black/10 [box-shadow:0_0.0625rem_0_0_#00000080]'
          : '',
      ]"
    />
  </div>
</template>
