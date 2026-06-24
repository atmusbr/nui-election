<script setup>
defineProps({
  mode: { default: "default" },
});

const labels = {
  white: "BRANCO",
  orange: "CORRIGE",
  green: "CONFIRMA",
};

const styles = {
  white:
    "bg-white [box-shadow:0_0.625rem_0_0_#333333,0_1rem_0_0_#33333341] active:[box-shadow:0_0_0_0_#333333,0_0_0_0_#33333341]",
  orange:
    "bg-orange-500 [box-shadow:0_0.625rem_0_0_#381a00,0_1rem_0_0_#381a0041] active:[box-shadow:0_0_0_0_#381a00,0_0_0_0_#381a0041]",
  green:
    "bg-green-500 [box-shadow:0_0.625rem_0_0_#0b4420,0_1rem_0_0_#0b442041] active:[box-shadow:0_0_0_0_#0b4420,0_0_0_0_#0b442041]",
};

const brailleGrids = {
  white: [
    [1, 0, 1, 0, 0, 0],
    [1, 0, 1, 1, 1, 0],
    [1, 0, 0, 0, 0, 0],
    [1, 1, 0, 1, 1, 0],
  ],
  orange: [
    [1, 1, 0, 0, 0, 0],
    [1, 0, 0, 1, 1, 0],
    [1, 0, 1, 1, 1, 0],
    [1, 0, 1, 1, 1, 0],
  ],
  green: [
    [1, 1, 0, 0, 0, 0],
    [1, 0, 0, 1, 1, 0],
    [1, 1, 0, 1, 1, 0],
    [1, 1, 1, 0, 0, 0],
  ],
};
</script>

<template>
  <div
    class="button"
    :class="[
      'size-full rounded cursor-pointer select-none active:translate-y-2 transition-all duration-75 border border-white/10 px-2 pb-3 pt-1',
      mode === 'green' ? 'h-20' : 'h-16',
      styles[mode],
    ]"
  >
    <span
      class="relative z-10 flex text-black flex-col justify-center items-center h-full font-bold text-lg"
    >
      <span :class="mode === 'green' ? 'scale-y-125' : ''">{{
        labels[mode]
      }}</span>
      <div class="flex items-center gap-2">
        <Braile
          v-for="(grid, i) in brailleGrids[mode]"
          :key="i"
          :grid="grid"
          mode="light"
        />
      </div>
    </span>
  </div>
</template>

<style scoped>
.button {
  color: #0b4420;
}
</style>
