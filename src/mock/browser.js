/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "election";
  }

  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const ELECTION_CONFIG = [
    {
      Name: "PREFEITO",
      Candidates: [
        {
          Number: "13",
          Name: "João Silva",
          Party: "PT",
          Image: "candidato1.webp",
        },
        { Number: "45", Name: "Ciro Gomes", Party: "PDT", Image: "candidato1.webp" },
        {
          Number: "22",
          Name: "Edvaldo Nogueira",
          Party: "PSB",
          Image: "candidato1.webp",
        },
      ],
    },
    {
      Name: "VEREADOR",
      Candidates: [
        { Number: "1301", Name: "José Costa", Party: "PT", Image: "candidato1.webp" },
        { Number: "4502", Name: "Zé Pena", Party: "PDT", Image: "candidato1.webp" },
      ],
    },
  ];

  const callbacks = {
    Theme: () => getTheme(),
    Config: () => ELECTION_CONFIG,
    Vote: (body) => {
      console.log("[mock] Vote", body);
      return true;
    },
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:election|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () => send("Open"),
    close: () => send("Close"),
  };

  const seed = () => {
    send("Open");
    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()   // abre a urna",
        "  nui.close()  // fecha",
        "  nui.send('Open')  // mesmo que nui.open()",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  setTimeout(seed, 50);
}
