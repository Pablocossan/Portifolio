/* =====================================================================
   Portfólio de Pablo Cossan: JavaScript puro, sem dependências.

   1. Preferências (roda já no <head>, antes da primeira pintura)
   2. Capítulos e rolagem        3. Animações de entrada e saída
   4. Menu e navegação           5. Abas e etapas
   6. Simulador do AquaMind      7. Habilidades e contato
   8. Central de acessibilidade  9. Narração
   ===================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  /* 1. PREFERÊNCIAS ================================================== */
  const STORE_KEY = "pablo-cossan:acessibilidade";
  const FONT_STEPS = [0.9, 1, 1.1, 1.25, 1.4, 1.6];
  const LINE_STEPS = [0, 0.25, 0.5, 0.75];
  const SPACE_STEPS = [0, 1, 2, 3];
  const DEFAULTS = {
    dark: false,
    reading: false,
    contrast: false,
    reduce: null,
    font: 1,
    line: 0,
    space: 0,
    rate: 1,
  };

  const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefs = { ...DEFAULTS, ...loadPrefs() };

  function loadPrefs() {
    // O armazenamento pode estar bloqueado ou conter dados inválidos.
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
      const valid = {};
      for (const key of ["dark", "reading", "contrast"])
        valid[key] = saved[key] === true;
      valid.reduce = typeof saved.reduce === "boolean" ? saved.reduce : null;
      const index = (value, steps, fallback) =>
        Number.isInteger(value) && value in steps ? value : fallback;
      valid.font = index(saved.font, FONT_STEPS, DEFAULTS.font);
      valid.line = index(saved.line, LINE_STEPS, 0);
      valid.space = index(saved.space, SPACE_STEPS, 0);
      valid.rate =
        saved.rate >= 0.5 && saved.rate <= 2 ? Number(saved.rate) : 1;
      return valid;
    } catch {
      return {};
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(prefs));
    } catch {
      /* segue sem salvar */
    }
  }

  /** null = seguir o sistema operacional; true/false = escolha do visitante. */
  const motionReduced = () => prefs.reduce ?? systemReduce.matches;
  const motionOff = () => motionReduced() || prefs.reading;

  function applyPrefs() {
    const fs = FONT_STEPS[prefs.font];
    root.classList.toggle("dark", prefs.dark);
    root.classList.toggle("reading", prefs.reading);
    root.classList.toggle("contrast", prefs.contrast);
    root.classList.toggle("reduce", motionReduced());
    root.classList.toggle(
      "large-text",
      fs > 1.1 || prefs.line > 0 || prefs.space > 0,
    );
    // Uma tela por vez só quando há espaço suficiente para o texto escolhido.
    root.classList.toggle(
      "paged",
      !prefs.reading && innerWidth / fs >= 1024 && innerHeight / fs >= 560,
    );
    root.style.setProperty("--fs", fs);
    root.style.setProperty("--line-add", LINE_STEPS[prefs.line]);
    root.style.setProperty("--letter", `${prefs.space * 0.03}em`);
    root.style.setProperty("--word", `${prefs.space * 0.08}em`);
    $('meta[name="theme-color"]')?.setAttribute(
      "content",
      prefs.dark ? "#071229" : "#ffffff",
    );
  }

  root.classList.add("js");
  applyPrefs();
  document.addEventListener("DOMContentLoaded", init);

  function init() {
    const chapters = $$(".chapter");
    let current = 0;
    const isPaged = () => root.classList.contains("paged");
    const onChapterChange = []; // funções avisadas quando o capítulo muda

    /* 2. CAPÍTULOS E ROLAGEM ========================================= */
    const header = $(".top");
    const isTall = (el) => el.offsetHeight > innerHeight + 2;

    function goTo(index, { focus = false, fromBelow = false } = {}) {
      const chapter = chapters[index];
      if (!chapter) return;
      let top = chapter.offsetTop;
      if (index > 0 && prefs.reading) top -= header.offsetHeight;
      if (fromBelow && isTall(chapter))
        top += chapter.offsetHeight - innerHeight;
      if (focus) $("h1, h2", chapter)?.focus({ preventScroll: true });
      window.scrollTo({ top, behavior: motionOff() ? "instant" : "smooth" });
    }

    /** Índice de destino, ou null quando o capítulo ainda tem conteúdo a rolar. */
    function nextFrom(direction) {
      const box = chapters[current].getBoundingClientRect();
      if (direction > 0 && box.bottom > innerHeight + 4) return null;
      if (direction < 0 && box.top < -4) return null;
      const next = current + direction;
      return next in chapters ? next : null;
    }

    // Roda do mouse e touchpad: um gesto avança um capítulo.
    let locked = false,
      lastWheel = 0,
      lastDelta = 0,
      unlockTimer = 0;

    function lock() {
      locked = true;
      clearTimeout(unlockTimer);
      unlockTimer = setTimeout(
        () => {
          locked = false;
        },
        motionOff() ? 250 : 750,
      );
    }

    function onWheel(event) {
      if (
        event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        event.target.closest(".a11y, .drop")
      )
        return;
      const size = Math.abs(event.deltaY);
      const quiet = event.timeStamp - lastWheel > 140;
      const stronger = size > lastDelta * 1.4 && size > 30;
      lastWheel = event.timeStamp;
      lastDelta = size;

      if (locked) {
        event.preventDefault();
        return;
      }
      const direction = Math.sign(event.deltaY);
      const next = direction ? nextFrom(direction) : null;
      if (next === null) return;
      event.preventDefault();
      if (!quiet && !stronger) return; // restante da inércia do gesto anterior
      lock();
      goTo(next, { fromBelow: direction < 0 });
    }

    function onKey(event) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented
      )
        return;
      if (event.target.closest('input, [role="tablist"], .a11y, .menu')) return;
      if (event.key === " " && event.target.closest("button, a")) return;
      const down =
        ["ArrowDown", "PageDown"].includes(event.key) ||
        (event.key === " " && !event.shiftKey);
      const up =
        ["ArrowUp", "PageUp"].includes(event.key) ||
        (event.key === " " && event.shiftKey);
      if (!down && !up) return;
      const next = nextFrom(down ? 1 : -1);
      if (next === null) return;
      event.preventDefault();
      if (locked) return;
      lock();
      goTo(next, { fromBelow: up });
    }

    // Links internos: rolagem, endereço e foco andam juntos.
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const index = chapters.findIndex((c) => `#${c.id}` === link.hash);
      if (index < 0) return;
      event.preventDefault();
      closeMenus();
      history.pushState(null, "", link.hash);
      lock();
      goTo(index, { focus: true });
    });
    window.addEventListener("popstate", () => {
      goTo(
        Math.max(
          0,
          chapters.findIndex((c) => `#${c.id}` === location.hash),
        ),
      );
    });

    let hashTimer = 0;
    function setCurrent(index) {
      const changed = index !== current;
      current = index;
      const { id, dataset } = chapters[index];
      root.dataset.rail = dataset.rail;
      $("[data-count]").textContent = index + 1;
      $$("[data-nav]").forEach((a) => {
        if (a.hash === `#${id}`) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      dropBtn.classList.toggle(
        "is-current",
        Boolean($(".drop [aria-current]")),
      );
      if (changed) {
        // Só atualiza o endereço quando a rolagem assenta, não a cada capítulo de passagem.
        clearTimeout(hashTimer);
        hashTimer = setTimeout(() => {
          if (location.hash !== `#${id}`)
            history.replaceState(null, "", `#${id}`);
        }, 400);
        onChapterChange.forEach((fn) => fn(index));
      }
      refreshReveals();
    }

    /* 3. ANIMAÇÕES DE ENTRADA E SAÍDA ================================
       Tela grande: o capítulo no centro controla todos os seus elementos.
       Capítulo maior que a tela: cada elemento anima quando aparece. */
    splitWords();
    const reveals = $$("[data-reveal], [data-split], [data-words]").map(
      (el) => {
        const chapter = el.closest(".chapter");
        return { el, chapter: chapters.indexOf(chapter), visible: false };
      },
    );
    chapters.forEach((_, c) => {
      reveals
        .filter((r) => r.chapter === c)
        .forEach((r, i) => r.el.style.setProperty("--i", i));
    });
    let tall = [];

    function refreshReveals() {
      for (const r of reveals) {
        const byElement = !isPaged() || tall[r.chapter];
        const show = byElement ? r.visible : r.chapter === current;
        if (!show) {
          const above = byElement
            ? r.el.getBoundingClientRect().bottom < innerHeight / 2
            : r.chapter < current;
          r.el.style.setProperty("--dir", above ? -1 : 1);
        } else if (byElement) {
          r.el.style.setProperty("--i", 0);
        }
        r.el.classList.toggle("in", show);
      }
    }

    function splitWords() {
      $$("[data-split], [data-words]").forEach((el) => {
        const masked = "split" in el.dataset;
        const words = el.textContent.trim().split(/\s+/);
        el.replaceChildren(
          ...words.flatMap((word, n) => {
            const outer = document.createElement("span");
            outer.className = "w";
            outer.style.setProperty("--n", n);
            if (masked) {
              const inner = document.createElement("span");
              inner.textContent = word;
              outer.append(inner);
            } else outer.textContent = word;
            return n ? [" ", outer] : [outer];
          }),
        );
      });
    }

    function observe() {
      if (!("IntersectionObserver" in window)) {
        root.classList.add("reduce"); // mostra tudo, sem animar
        return;
      }
      const elements = new Map(reveals.map((r) => [r.el, r]));
      const elementObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            elements.get(e.target).visible = e.isIntersecting;
          });
          refreshReveals();
        },
        { rootMargin: "-4% 0px -6% 0px" },
      );
      reveals.forEach((r) => elementObserver.observe(r.el));

      const chapterObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries.filter((e) => e.isIntersecting).pop();
          if (entry) setCurrent(chapters.indexOf(entry.target));
        },
        { rootMargin: "-50% 0px -50% 0px" },
      );
      chapters.forEach((c) => chapterObserver.observe(c));
    }

    // Barra de progresso e parallax: no máximo uma atualização por quadro.
    const parallax = $$("[data-parallax]");
    let frame = 0;
    function onScroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = root.scrollHeight - innerHeight;
        root.style.setProperty("--p", max > 0 ? clamp(scrollY / max, 0, 1) : 0);
        if (motionOff() || !isPaged()) return;
        parallax.forEach((el) => {
          const box = el.parentElement.getBoundingClientRect();
          if (box.bottom < 0 || box.top > innerHeight) return;
          const offset =
            (box.top + box.height / 2 - innerHeight / 2) *
            -Number(el.dataset.parallax);
          el.style.transform = `translate3d(0, ${clamp(offset, -box.height * 0.055, box.height * 0.055)}px, 0)`;
        });
      });
    }

    /* 4. MENU E NAVEGAÇÃO ============================================ */
    const menu = $(".menu");
    const burger = $(".burger");
    const dropBtn = $(".drop-btn");

    function setMenu(open) {
      menu.classList.toggle("is-open", open);
      root.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open);
      $("[data-burger-label]").textContent = open
        ? "Fechar menu"
        : "Abrir menu";
      $("main").inert = open;
    }
    const setDrop = (open) => dropBtn.setAttribute("aria-expanded", open);
    const isOpen = (button) => button.getAttribute("aria-expanded") === "true";
    function closeMenus() {
      setMenu(false);
      setDrop(false);
    }

    burger.addEventListener("click", () => setMenu(!isOpen(burger)));
    dropBtn.addEventListener("click", () => setDrop(!isOpen(dropBtn)));
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".has-drop")) setDrop(false);
    });
    $(".has-drop").addEventListener("focusout", (e) => {
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
        setDrop(false);
    });

    /* 5. ABAS (ESTUDOS DE CASO) E ETAPAS (PROCESSO) ==================
       O HTML traz todo o conteúdo aberto. Em telas grandes ele vira abas
       e painéis; no celular e no modo leitura volta ao formato original. */
    const tabSets = $$("[data-tabs]").map((box) => {
      const panels = $$(".panel", box);
      const media = $(".case-media", box.closest("[data-case]"));
      const shots = $$(".shot", media);
      const list = document.createElement("div");
      list.className = "tablist";
      list.setAttribute("role", "tablist");
      list.setAttribute("aria-label", box.dataset.tabs);
      let selected = 0;

      const tabs = panels.map((panel, i) => {
        const id = `${box.closest(".chapter").id}-${i}`;
        panel.id = `painel-${id}`;
        const tab = document.createElement("button");
        Object.assign(tab, {
          type: "button",
          id: `aba-${id}`,
          textContent: panel.dataset.tab,
        });
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", panel.id);
        tab.addEventListener("click", () => select(i));
        list.append(tab);
        return tab;
      });

      list.addEventListener("keydown", (e) => {
        const target = {
          ArrowRight: selected + 1,
          ArrowLeft: selected - 1,
          Home: 0,
          End: tabs.length - 1,
        }[e.key];
        if (target === undefined) return;
        e.preventDefault();
        select((target + tabs.length) % tabs.length);
        tabs[selected].focus();
      });

      function select(i) {
        selected = i;
        tabs.forEach((tab, n) => {
          tab.setAttribute("aria-selected", n === i);
          tab.tabIndex = n === i ? 0 : -1;
        });
        panels.forEach((p, n) => p.classList.toggle("is-off", n !== i));
        shots.forEach((s, n) =>
          s.classList.toggle("is-on", n === Number(panels[i].dataset.media)),
        );
      }

      function enhance(on) {
        if (on === box.classList.contains("is-tabbed")) return;
        box.classList.toggle("is-tabbed", on);
        media.classList.toggle("has-tabs", on);
        if (on) box.prepend(list);
        else list.remove();
        panels.forEach((p, i) => {
          if (on) {
            p.setAttribute("role", "tabpanel");
            p.setAttribute("aria-labelledby", tabs[i].id);
          } else {
            p.removeAttribute("role");
            p.removeAttribute("aria-labelledby");
          }
        });
        if (on) select(selected);
      }
      const show = (panel) => {
        if (panels.includes(panel)) select(panels.indexOf(panel));
      };
      return { enhance, show };
    });

    const stagesBox = $("[data-stages]");
    const stages = $$(".stage", stagesBox).map((el, i) => {
      const title = $("h3", el);
      const body = $(".stage-body", el);
      body.id = `etapa-${i}`;
      return { el, title, body, text: title.textContent };
    });
    function openStage(i) {
      stages.forEach((s, n) => {
        s.el.classList.toggle("is-open", n === i);
        $("button", s.title)?.setAttribute("aria-expanded", n === i);
      });
      stagesBox.style.setProperty(
        "--cols",
        stages.map((_, n) => (n === i ? "3.2fr" : "1fr")).join(" "),
      );
    }
    function enhanceStages(on) {
      if (on !== Boolean($("button", stagesBox))) {
        stages.forEach((s, i) => {
          if (!on) {
            s.title.textContent = s.text;
            return;
          }
          const button = document.createElement("button");
          button.type = "button";
          button.className = "stage-btn";
          button.setAttribute("aria-controls", s.body.id);
          const label = document.createElement("span");
          label.textContent = s.text;
          button.append(label);
          button.addEventListener("click", () => openStage(i));
          s.title.replaceChildren(button);
        });
        if (on) openStage(0);
      }
      // Garante altura para o texto mais longo, mesmo com espaçamento ampliado.
      const tallest = on
        ? Math.max(...stages.map((s) => s.body.offsetHeight))
        : 0;
      stagesBox.style.minHeight = on ? `calc(${tallest}px + 7rem)` : "";
    }

    /* 6. SIMULADOR DO AQUAMIND =======================================
       Mesma calibração e mesmas faixas do código publicado no GitHub. */
    const CM_EMPTY = 21.17,
      CM_FULL = 6.94;
    const level = $("#nivel");
    function updateLevel() {
      const value = Number(level.value);
      const cm = CM_EMPTY - (CM_EMPTY - CM_FULL) * (value / 100);
      const status =
        value >= 80
          ? "Caixa quase cheia"
          : value >= 50
            ? "Nível seguro"
            : value >= 20
              ? "Nível moderado"
              : "Nível crítico";
      $("[data-sim-level]").textContent = `${value}%`;
      const statusEl = $("[data-sim-status]");
      if (statusEl.textContent !== status) statusEl.textContent = status;
      $("[data-sim-dist]").textContent =
        `${cm.toFixed(1).replace(".", ",")} cm`;
      level.setAttribute("aria-valuetext", `${value}%, ${status}`);
      $("#aquamind").style.setProperty("--level", value);
    }
    level.addEventListener("input", updateLevel);
    updateLevel();

    /* 7. HABILIDADES E CONTATO ======================================= */
    $$(".skill-list li").forEach((li) => {
      const meter = document.createElement("span");
      meter.className = "meter";
      meter.setAttribute("aria-hidden", "true"); // o texto "n de 5" já informa o nível
      for (let n = 0; n < 5; n++) {
        const bar = document.createElement("i");
        bar.style.setProperty("--n", n);
        bar.classList.toggle("on", n < Number(li.dataset.level));
        meter.append(bar);
      }
      li.insertBefore(meter, $(".skill-num", li));
    });

    $$("[data-copy]").forEach((button) => {
      const label = $("[data-copy-label]", button);
      const original = label.textContent;
      let timer = 0;
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
          label.textContent = "E-mail copiado";
        } catch {
          // Sem permissão: seleciona o endereço para cópia manual.
          getSelection().selectAllChildren($(".mail-link"));
          label.textContent = "Selecionado, copie";
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
          label.textContent = original;
        }, 2500);
      });
    });

    /* 8. CENTRAL DE ACESSIBILIDADE =================================== */
    const panel = $("#a11y");
    const panelBtn = $(".a11y-btn");

    function setPanel(open) {
      if (open === !panel.hidden) return;
      if (open) closeMenus();
      panel.hidden = !open;
      panelBtn.setAttribute("aria-expanded", open);
      if (open) panel.focus({ preventScroll: true });
      else panelBtn.focus({ preventScroll: true });
    }
    panelBtn.addEventListener("click", () => setPanel(panel.hidden));
    $("[data-a11y-close]").addEventListener("click", () => setPanel(false));

    document.addEventListener("keydown", (event) => {
      if (event.altKey && event.shiftKey && event.code === "KeyA") {
        event.preventDefault();
        setPanel(panel.hidden);
      } else if (event.key === "Escape") {
        if (!panel.hidden) setPanel(false);
        else if (isOpen(dropBtn)) {
          setDrop(false);
          dropBtn.focus();
        } else if (isOpen(burger)) {
          setMenu(false);
          burger.focus();
        }
      }
    });

    $$("[data-set]").forEach((button) =>
      button.addEventListener("click", () => {
        const key = button.dataset.set;
        prefs[key] = !(key === "reduce" ? motionReduced() : prefs[key]);
        commit();
      }),
    );

    const STEPPERS = {
      font: {
        steps: FONT_STEPS,
        text: (i) => `${Math.round(FONT_STEPS[i] * 100)}%`,
      },
      line: { steps: LINE_STEPS, text: (i) => (i ? `+${i}` : "Padrão") },
      space: { steps: SPACE_STEPS, text: (i) => (i ? `+${i}` : "Padrão") },
    };
    $$("[data-step]").forEach((box) =>
      box.addEventListener("click", (event) => {
        const button = event.target.closest("[data-dir]");
        if (!button) return;
        const key = box.dataset.step;
        prefs[key] = clamp(
          prefs[key] + Number(button.dataset.dir),
          0,
          STEPPERS[key].steps.length - 1,
        );
        commit();
        // Um botão desabilitado perde o foco: passa para o vizinho.
        if (button.disabled) $("[data-dir]:not(:disabled)", box).focus();
      }),
    );

    $("[data-a11y-reset]").addEventListener("click", () => {
      Object.assign(prefs, DEFAULTS);
      commit();
      narrator.rateChanged();
    });

    function syncControls() {
      $$("[data-set]").forEach((b) => {
        b.setAttribute(
          "aria-checked",
          b.dataset.set === "reduce" ? motionReduced() : prefs[b.dataset.set],
        );
      });
      $$("[data-step]").forEach((box) => {
        const { steps, text } = STEPPERS[box.dataset.step];
        const i = prefs[box.dataset.step];
        $("output", box).textContent = text(i);
        $('[data-dir="-1"]', box).disabled = i === 0;
        $('[data-dir="1"]', box).disabled = i === steps.length - 1;
      });
      $("#rate").value = prefs.rate;
      $("[data-rate-out]").textContent =
        `${String(prefs.rate).replace(".", ",")}×`;
    }

    function commit() {
      savePrefs();
      layout();
      syncControls();
    }
    systemReduce.addEventListener?.("change", () => {
      layout();
      syncControls();
    });

    /** Reaplica preferências e formato, mantendo o visitante no mesmo capítulo. */
    let wheelOn = false,
      ready = false;
    function layout() {
      const chapter = chapters[current];
      const before = chapter.getBoundingClientRect();
      const ratio = before.height
        ? clamp(-before.top / before.height, 0, 1)
        : 0;
      const wasPaged = isPaged();
      applyPrefs();
      const paged = isPaged();
      tabSets.forEach((t) => t.enhance(paged));
      enhanceStages(paged);
      tall = chapters.map(isTall);
      if (!paged || motionOff())
        parallax.forEach((el) => {
          el.style.transform = "";
        });
      if (innerWidth >= 1024 && isOpen(burger)) setMenu(false);

      if (paged !== wheelOn) {
        // o listener só existe enquanto é necessário
        wheelOn = paged;
        const action = paged ? "addEventListener" : "removeEventListener";
        window[action]("wheel", onWheel, { passive: false });
        window[action]("keydown", onKey);
      }
      if (ready) {
        const top =
          paged && !isTall(chapter)
            ? chapter.offsetTop
            : chapter.offsetTop + ratio * chapter.offsetHeight;
        const offset =
          prefs.reading && wasPaged && current > 0 ? header.offsetHeight : 0;
        window.scrollTo({
          top: Math.max(0, top - offset),
          behavior: "instant",
        });
      }
      refreshReveals();
      onScroll();
    }

    let resizeTimer = 0,
      lastWidth = innerWidth;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // No celular a barra de endereço muda só a altura: não reposicionar.
        if (innerWidth === lastWidth && !isPaged() && innerWidth < 1024) return;
        lastWidth = innerWidth;
        layout();
      }, 150);
    });

    /* 9. NARRAÇÃO (Web Speech API) =================================== */
    const narrator = createNarrator();

    function createNarrator() {
      const synth =
        "speechSynthesis" in window && "SpeechSynthesisUtterance" in window
          ? window.speechSynthesis
          : null;
      const buttons = Object.fromEntries(
        $$("[data-narr]").map((b) => [b.dataset.narr, b]),
      );
      const status = $("[data-narr-status]");
      const rate = $("#rate");
      let state = "idle"; // idle | playing | paused
      let queue = [],
        position = 0,
        voice = null,
        warning = "";
      let session = 0; // invalida eventos de falas já canceladas
      let watchdog = 0;

      function pickVoice() {
        const voices = synth.getVoices();
        const lang = (v) => v.lang.replace("_", "-").toLowerCase();
        voice =
          voices.find((v) => lang(v) === "pt-br") ||
          voices.find((v) => lang(v).startsWith("pt")) ||
          null;
        if (!voices.length)
          warning =
            "Nenhuma voz foi encontrada neste navegador. A narração depende das vozes instaladas no dispositivo.";
        else if (!voice)
          warning =
            "Não há voz em português neste dispositivo. A leitura pode soar estranha.";
        else if (lang(voice) !== "pt-br")
          warning =
            "Sem voz em português do Brasil: usando outra variante do português.";
        else warning = "";
        if (state === "idle") render(warning);
      }

      function render(message) {
        const focused = document.activeElement;
        buttons.play.hidden = state !== "idle";
        buttons.pause.hidden = state !== "playing";
        buttons.resume.hidden = state !== "paused";
        buttons.stop.hidden = state === "idle";
        buttons.play.disabled = !synth;
        rate.disabled = !synth;
        if (message !== undefined) status.textContent = message;
        // Ao trocar de botão, o foco acompanha o controle equivalente.
        if (focused?.dataset?.narr && focused.hidden) {
          (state === "playing"
            ? buttons.pause
            : state === "paused"
              ? buttons.resume
              : buttons.play
          ).focus();
        }
      }

      /** Divide o capítulo em frases curtas: falas longas são cortadas por alguns navegadores. */
      function collect(chapter) {
        return $$("h1, h2, h3, p, li, dt, dd, figcaption", chapter)
          .filter(
            (el) =>
              !el.closest(
                '[data-noread], .foot, .actions, [aria-hidden="true"]',
              ) && !el.querySelector("p, li"),
          )
          .flatMap((el) => {
            const text = el.textContent.replace(/\s+/g, " ").trim();
            const parts = text.match(/[^.!?;:]+[.!?;:]*\s*/g) || [];
            return parts
              .map((part) => ({ el, text: part.trim() }))
              .filter((p) => /[\p{L}\p{N}]/u.test(p.text));
          });
      }

      function highlight(el) {
        $$(".is-spoken").forEach((e) => e.classList.remove("is-spoken"));
        if (!el) return;
        el.classList.add("is-spoken");
        const tabPanel = el.closest(".panel");
        if (tabPanel && isPaged()) tabSets.forEach((t) => t.show(tabPanel));
        const stage = stages.findIndex((s) => s.el.contains(el));
        if (stage >= 0 && isPaged()) openStage(stage);
        const box = el.getBoundingClientRect();
        if (box.top < header.offsetHeight || box.bottom > innerHeight) {
          if (!isPaged() || tall[current])
            el.scrollIntoView({
              block: "center",
              behavior: motionOff() ? "instant" : "smooth",
            });
        }
      }

      function halt() {
        session++;
        clearTimeout(watchdog);
        synth.cancel();
      }

      function speak() {
        halt();
        const mine = session;
        const item = queue[position];
        if (!item) {
          finish("Leitura concluída.");
          return;
        }
        const utterance = new SpeechSynthesisUtterance(item.text);
        utterance.lang = voice?.lang || "pt-BR";
        if (voice) utterance.voice = voice;
        utterance.rate = prefs.rate;
        utterance.onstart = () => {
          if (mine !== session) return;
          clearTimeout(watchdog);
          highlight(item.el);
        };
        utterance.onend = () => {
          if (mine !== session) return;
          position++;
          speak();
        };
        utterance.onerror = () => {
          if (mine === session)
            finish(
              "O navegador não conseguiu reproduzir a voz. Tente iniciar de novo.",
            );
        };
        watchdog = setTimeout(() => {
          if (mine === session)
            finish(
              "A voz não respondeu. Verifique se há uma voz em português instalada no dispositivo.",
            );
        }, 6000);
        synth.speak(utterance);
      }

      function finish(message) {
        halt();
        state = "idle";
        highlight(null);
        render(message);
      }

      if (!synth) {
        render("Este navegador não oferece suporte à narração de textos.");
        return { rateChanged() {} };
      }

      buttons.play.addEventListener("click", () => {
        queue = collect(chapters[current]);
        position = 0;
        state = "playing";
        render(`Lendo: ${chapters[current].dataset.title}. ${warning}`.trim());
        speak();
      });
      // Pausar cancela a fala e guarda a frase; pause() nativo falha no Android.
      buttons.pause.addEventListener("click", () => {
        halt();
        state = "paused";
        render("Leitura pausada.");
      });
      buttons.resume.addEventListener("click", () => {
        state = "playing";
        render(`Lendo: ${chapters[current].dataset.title}.`);
        speak();
      });
      buttons.stop.addEventListener("click", () =>
        finish("Leitura interrompida."),
      );

      function rateChanged() {
        if (state === "playing") speak();
      }
      rate.addEventListener("input", () => {
        prefs.rate = Number(rate.value);
        savePrefs();
        syncControls();
      });
      rate.addEventListener("change", rateChanged);

      onChapterChange.push(() => {
        if (state !== "idle")
          finish("A leitura parou porque o capítulo mudou.");
      });
      window.addEventListener("pagehide", () => finish(""));
      synth.addEventListener?.("voiceschanged", pickVoice);
      pickVoice();
      return { rateChanged };
    }

    /* INÍCIO ========================================================= */
    layout();
    syncControls();
    const hashIndex = chapters.findIndex((c) => `#${c.id}` === location.hash);
    if (hashIndex > 0) {
      current = hashIndex;
      window.scrollTo({
        top: chapters[hashIndex].offsetTop,
        behavior: "instant",
      });
    }
    setCurrent(current);
    observe();
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    ready = true;
    // As fontes alteram as alturas: mede de novo quando terminarem de carregar.
    document.fonts?.ready.then(layout);
  }
})();
