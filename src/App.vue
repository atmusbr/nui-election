<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";
import fetchNui from "@utils/fetchNui";

// Componentes
import Braile from "@components/Braile.vue";
import Button from "@components/Button.vue";
import ButtonNumber from "@components/ButtonNumber.vue";

const settings = useSettingsStore();

const loading = ref(false);
const hierarchy = ref([]);
const done = ref(false);
const currentVote = ref(0);
const typed = ref("");
const selectedIndex = ref(null);

const numberLength = computed(() =>
  hierarchy.value.length > 0
    ? hierarchy.value[currentVote.value].Candidates[0].Number.length
    : 0,
);

const candidates = computed(() =>
  hierarchy.value.length > 0
    ? hierarchy.value[currentVote.value].Candidates
    : [],
);

const selected = computed(() => candidates.value[selectedIndex.value] ?? null);

const brailleNumbers = [
  [1, 0, 0, 0, 0, 0],
  [1, 0, 1, 0, 0, 0],
  [1, 1, 0, 0, 0, 0],
  [1, 1, 0, 1, 0, 0],
  [1, 0, 0, 1, 0, 0],
  [1, 1, 1, 0, 0, 0],
  [1, 1, 1, 1, 0, 0],
  [1, 0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0, 0],
  [],
  [0, 1, 1, 1, 0, 0],
];

function playAudio(type) {
  const audio = new Audio(
    `./audios/${type === "confirm" ? "confirm" : "key"}.mp3`,
  );
  audio.currentTime = 0;
  audio.play();
}

function appendDigit(e) {
  const n = e === 11 ? 0 : e;
  if (typed.value.length < numberLength.value) typed.value += n;
}

async function voteWhite() {
  if (done.value || loading.value) {
    playAudio();
    return;
  }
  playAudio("confirm");
  loading.value = true;
  try {
    const result = await fetchNui("Vote", {
      Vote: currentVote.value + 1,
      Candidate: "white",
    });
    if (result) {
      if (currentVote.value + 1 >= hierarchy.value.length) {
        done.value = true;
        setTimeout(() => settings.close(), 3000);
        return;
      }
      typed.value = "";
      selectedIndex.value = null;
      currentVote.value++;
    }
  } catch {
    /* silenciar erro NUI */
  } finally {
    loading.value = false;
  }
}

function correct() {
  playAudio();
  if (!done.value && !loading.value) {
    typed.value = "";
    selectedIndex.value = null;
  }
}

async function voteConfirm() {
  if (typed.value.length < numberLength.value || done.value || loading.value) {
    playAudio();
    return;
  }
  playAudio("confirm");
  loading.value = true;
  try {
    const result = await fetchNui("Vote", {
      Vote: currentVote.value + 1,
      Candidate: selected.value ? selectedIndex.value + 1 : null,
    });
    if (result) {
      if (currentVote.value + 1 >= hierarchy.value.length) {
        done.value = true;
        setTimeout(() => settings.close(), 3000);
        return;
      }
      typed.value = "";
      selectedIndex.value = null;
      currentVote.value++;
    }
  } catch {
    /* silenciar erro NUI */
  } finally {
    loading.value = false;
  }
}

watch(typed, (val) => {
  if (val.length >= numberLength.value && candidates.value.length > 0) {
    const idx = candidates.value.findIndex((c) => c.Number == val);
    selectedIndex.value = idx > -1 ? idx : null;
  }
});

useNuiEvent("Open", () => {
  typed.value = "";
  selectedIndex.value = null;
  done.value = false;
  currentVote.value = 0;
  settings.display = true;
});

useNuiEvent("Close", () => {
  settings.display = false;
});

onMounted(() => {
  fetchNui("Config")
    .then((data) => {
      if (data) hierarchy.value = data;
    })
    .catch(() => {});
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="settings.display"
      id="container"
      class="flex items-center justify-center h-full"
    >
      <div class="relative w-[80rem] h-[45rem]">
        <div class="rounded-b-[2.25rem] w-full h-full p-7 flex flex-col urna">
          <div
            class="bg-neutral-200 rounded-t-xl h-20 mx-auto w-[calc(90%)] urna-top"
          />
          <div
            class="relative rounded-b-xl bg-neutral-100 w-full flex-1 flex items-stretch overflow-hidden gap-6 p-10"
          >
            <!-- Left panel -->
            <div
              class="flex-1 h-full bg-gradient-to-r from-white to-neutral-200 border border-neutral-300 rounded p-10 flex flex-col"
            >
              <div
                v-if="done"
                class="flex-1 flex items-center justify-center text-9xl font-semibold"
              >
                FIM
              </div>
              <template v-else>
                <div class="flex-1 flex items-start">
                  <div class="flex-1">
                    <p>Seu voto para</p>
                    <p class="uppercase text-3xl font-bold">
                      {{ hierarchy[currentVote]?.Name }}
                    </p>
                    <div class="flex items-center gap-2 mt-4">
                      <div
                        v-for="i in numberLength"
                        :key="i"
                        class="border-2 border-black/50 w-14 h-20 rounded flex items-center justify-center text-5xl"
                      >
                        {{ typed && String(typed).split("")[i - 1] }}
                      </div>
                    </div>
                    <div v-if="selected" class="mt-4 text-xl space-y-2">
                      <p><b>Nome:</b> {{ selected.Name }}</p>
                      <p><b>Partido:</b> {{ selected.Party }}</p>
                    </div>
                    <p
                      v-else-if="
                        !selected && String(typed).length >= numberLength
                      "
                      class="text-5xl font-bold mt-6 animate-pulse"
                    >
                      VOTO NULO
                    </p>
                  </div>
                  <div
                    v-if="selected"
                    class="w-36 aspect-[3/5] overflow-hidden border border-black/40 flex flex-col"
                  >
                    <div class="w-full flex-1 overflow-hidden">
                      <img
                        :src="`images/candidatos/${selected.Image}`"
                        class="size-full object-cover object-center grayscale"
                      />
                    </div>
                    <div class="border-t border-black/40 p-2 text-center">
                      {{ selected.Name }}
                    </div>
                  </div>
                </div>
                <div class="border-t border-black/20 pt-4 mt-4">
                  <p>Aperte a tecla:</p>
                  <p><b>BRANCO</b> para votar em BRANCO</p>
                  <p><b>LARANJA</b> para CORRIGIR este voto</p>
                  <p><b>VERDE</b> para CONFIRMAR este voto</p>
                </div>
              </template>
            </div>

            <!-- Right panel -->
            <div class="w-96 flex flex-col gap-4">
              <div class="h-20 bg-white border rounded border-neutural-300">
                <img
                  :src="'images/logo.webp'"
                  class="size-full object-contain object-center"
                />
              </div>
              <div
                class="flex-1 bg-neutral-900 rounded flex flex-col items-center justify-center"
              >
                <div class="w-2/3 grid grid-cols-3 gap-x-2 gap-y-5 pt-4">
                  <template v-for="e in 11" :key="e">
                    <ButtonNumber v-if="e !== 10" @click="appendDigit(e)">
                      {{ e === 11 ? 0 : e }}
                      <Braile class="ml-1" :grid="[0, 1, 0, 1, 1, 1]" />
                      <Braile :grid="brailleNumbers[e - 1]" />
                    </ButtonNumber>
                    <div v-else />
                  </template>
                </div>
                <div class="grid grid-cols-3 items-end gap-2 p-4">
                  <Button mode="white" @click="voteWhite" />
                  <Button mode="orange" @click="correct" />
                  <Button mode="green" @click="voteConfirm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
