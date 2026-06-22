import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
  }),
  actions: {
    close() {
      fetchNui("Close").catch(() => {});
      this.display = false;
    },
  },
});
