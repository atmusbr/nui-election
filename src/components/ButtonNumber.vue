<script setup>
function playKey() {
  const audio = new Audio("./audios/key.mp3");
  audio.currentTime = 0;
  audio.play();
}
</script>

<template>
  <button
    class="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-950 rounded cursor-pointer select-none active:translate-y-2 active:[box-shadow:0_0_0_0_#000000,0_0_0_0_#00000041] transition-all duration-75 [box-shadow:0_0.625rem_0_0_#000000,0_1rem_0_0_#00000041] border border-white/10 text-white px-2 py-2.5"
    @click="playKey"
  >
    <span
      class="flex items-center justify-center gap-1 h-full font-bold text-lg"
    >
      <slot />
    </span>
  </button>
</template>
