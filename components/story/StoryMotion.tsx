"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cap, capBridge, pointer } from "./capState";
import { applySceneColors, type SceneColorId } from "./sceneColors";
import s from "./story.module.css";

// O 3D fica em um pedaço próprio e nunca é renderizado no servidor.
const Cap3D = dynamic(() => import("./Cap3D"), { ssr: false });

type Nav = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

/** Movimento só quando o aparelho e a pessoa permitem. */
function motionAllowed() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Nav;
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) return false;
  return true;
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Pose = { x: number; y: number; s: number; rx: number; rz: number };
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const KEYS = ["x", "y", "s", "rx", "rz"] as const;

/**
 * Liga a página de entrada:
 *  - a cor da tela inteira vira quando um trecho cruza o meio da tela;
 *  - os textos palavra por palavra (RiseText) tocam ao entrar na tela;
 *  - os serviços e textos aparecem ao entrar na tela;
 *  - a foto do Family Day encolhe com a rolagem (--p);
 *  - o capelo 3D fica no meio, gira devagar e desce pelos serviços;
 *  - a tela de carregamento sai quando fontes, página e capelo estão prontos.
 */
export function StoryMotion() {
  const [load3D, setLoad3D] = useState(false);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const rootRef = useRef<HTMLElement | null>(null);
  const capReady = useRef<() => void>(() => {});

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-story]");
    if (!root) return;
    rootRef.current = root;
    const html = document.documentElement;
    const q = (sel: string) => root.querySelector<HTMLElement>(sel);
    const motion = motionAllowed();
    const with3D = motion && webglAvailable();
    const wide = window.matchMedia("(min-width: 900px)");
    let cancelled = false;
    let entered = false;

    /* ---------- Cor da tela inteira (calculada na rolagem, em measure) ---------- */
    root.dataset.flip = "on";
    const scenes = [...root.querySelectorAll<HTMLElement>("[data-scene-id]")];
    let currentScene = "";
    const setScene = (id: SceneColorId) => {
      if (id === currentScene) return;
      currentScene = id;
      applySceneColors(id);
    };
    setScene("abertura");

    /* ---------- Aparecer ao entrar na tela ---------- */
    let revealIO: IntersectionObserver | null = null;
    let playIO: IntersectionObserver | null = null;
    if (motion) {
      root.dataset.motion = "on";
      // Toca ao entrar; ao voltar a rolagem para cima (o elemento sai por baixo),
      // volta ao estado inicial para tocar de novo: as animações valem nos dois sentidos.
      const toggle = (entries: IntersectionObserverEntry[]) => {
        for (const e of entries) {
          if (e.isIntersecting && (!e.target.hasAttribute("data-play") || e.intersectionRatio >= 0.6)) e.target.setAttribute("data-in", "");
          else if (!e.isIntersecting && e.boundingClientRect.top >= (e.rootBounds?.bottom ?? window.innerHeight)) e.target.removeAttribute("data-in");
        }
      };
      revealIO = new IntersectionObserver(toggle, { rootMargin: "0px 0px -12% 0px" });
      root.querySelectorAll("[data-reveal], [data-rise]").forEach((el) => revealIO!.observe(el));
      // Cenas que tocam uma sequência: começam com o elemento quase todo na tela.
      playIO = new IntersectionObserver(toggle, { threshold: [0, 0.6] });
      root.querySelectorAll("[data-play]").forEach((el) => playIO!.observe(el));
    }

    /* ---------- Rolagem: cores, Family Day e capelo ---------- */
    const fd = q("[data-fd]");
    const progressEls = [...root.querySelectorAll<HTMLElement>("[data-progress]")];
    const arrival = q('[data-scene-id="formatura"]');
    const firstServices = q('[data-scene-id="servicos-claro"]');
    const lastServices = q('[data-scene-id="servicos-laranja"]');
    const target: Pose = { x: 0, y: 0, s: 0.5, rx: 0.42, rz: 0 };
    const restScale = () => (wide.matches ? 0.34 : 0.4);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    /** Progresso de uma seção fixada (0 quando chega ao topo, 1 quando vai sair). */
    type Rect = { top: number; bottom: number; height: number };
    const pinned = (r: Rect, vh: number) => (r.height > vh * 1.05 ? clamp01(-r.top / (r.height - vh)) : clamp01((vh / 2 - r.top) / r.height));

    // Posições guardadas: a rolagem só faz contas com scrollY, sem medir a página a
    // cada quadro (medir e escrever variáveis no mesmo quadro força o navegador a
    // recalcular o layout várias vezes). Remede só quando o layout muda.
    const tracked = [...new Set([...scenes, ...progressEls, fd, arrival, firstServices, lastServices])].filter(Boolean) as HTMLElement[];
    const boxes = new Map<HTMLElement, { top: number; height: number }>();
    const relayout = () => {
      const y = window.scrollY;
      for (const el of tracked) {
        const r = el.getBoundingClientRect();
        boxes.set(el, { top: r.top + y, height: r.height });
      }
    };
    const rect = (el: HTMLElement): Rect => {
      const b = boxes.get(el) ?? { top: 0, height: 0 };
      const top = b.top - window.scrollY;
      return { top, bottom: top + b.height, height: b.height };
    };
    let lastY = window.scrollY;
    let lastT = performance.now();
    let velTimer = 0;

    const measure = () => {
      const vh = window.innerHeight;

      // A cor é a do trecho que cruza o meio da tela. Um trecho com data-split
      // troca de cor na metade (quando o capelo passa pelo meio).
      for (const el of scenes) {
        const r = rect(el);
        if (r.top <= vh / 2 && r.bottom > vh / 2) {
          const split = el.dataset.split as SceneColorId | undefined;
          // Sem movimento a cena fica na primeira cor (não há segunda parte).
          const after = motion && !!split && pinned(r, vh) >= 0.5;
          // A segunda parte da cena (data-after) toca junto com a virada de cor.
          if (split && motion) el.toggleAttribute("data-after", after);
          setScene(after ? split! : (el.dataset.sceneId as SceneColorId));
          break;
        }
      }

      // Seções com progresso da rolagem (--p): o círculo de "Mas antes".
      if (motion)
        for (const el of progressEls) {
          const r = rect(el);
          el.style.setProperty("--p", pinned(r, vh).toFixed(4));
        }
      if (fd && motion) {
        const r = rect(fd);
        fd.style.setProperty("--p", clamp01(-r.top / Math.max(1, r.height - vh)).toFixed(4));
      }
      if (!with3D || !arrival || !firstServices || !lastServices) return;

      const ar = rect(arrival);
      const a = rect(firstServices);
      const b = rect(lastServices);
      target.x = 0;
      target.rx = 0.42;
      target.rz = 0;
      target.s = restScale();
      cap.spin = 0.32;

      if (ar.top > 0) {
        // Abertura: o capelo vai embora junto com a página, pelo alto.
        target.y = (window.scrollY / vh) * 2;
      } else if (ar.bottom > vh) {
        // "Sua formatura está chegando": sobe da base, girando, e cruza o texto.
        const p = pinned(ar, vh);
        target.y = -1.5 + 3 * smooth(p);
        target.x = Math.sin(p * Math.PI) * (wide.matches ? 0.12 : 0.05);
        target.rz = -0.35 + 0.7 * p;
        target.rx = 0.3 + 0.3 * Math.sin(p * Math.PI);
        target.s = restScale() * 1.3;
        cap.spin = 0.9;
      } else {
        // Serviços: entra pelo alto, fica no meio enquanto o conteúdo sobe e cai no fim.
        const enterT = clamp01((a.top - vh * 0.3) / (vh * 0.7));
        const sp = clamp01((vh / 2 - a.top) / Math.max(1, b.bottom - a.top));
        const fall = clamp01((vh * 0.75 - b.bottom) / (vh * 0.7));
        target.x = Math.sin(sp * Math.PI * 7) * (wide.matches ? 0.035 : 0.05);
        target.y = 1.5 * enterT * enterT - fall * fall * 1.6;
        // No celular fica um pouco menor entre os serviços, para passar entre eles.
        target.s = restScale() - (wide.matches ? 0 : Math.min(1, sp * 10) * 0.08);
        target.rx = 0.42 + Math.sin(sp * Math.PI * 4) * 0.22 + fall * 0.6;
        target.rz = Math.sin(sp * Math.PI * 5) * 0.16 + fall * 0.5;
        cap.spin = 0.32 + sp * 0.25;
      }
      if (Math.abs(target.y) >= 1.45) target.s = 0; // fora da tela: para de desenhar
      if (!entered) target.s = 0; // ainda atrás da tela de carregamento

      startFollow();
    };

    // O capelo persegue a pose-alvo com suavização.
    let followId = 0;
    const follow = () => {
      followId = 0;
      let delta = 0;
      // Reaparecendo depois de sumir: vai direto para o lugar, sem atravessar a tela.
      if (cap.s < 0.02 && target.s > 0) {
        cap.x = target.x;
        cap.y = target.y;
      }
      KEYS.forEach((k) => {
        const d = target[k] - cap[k];
        cap[k] += d * 0.14;
        delta = Math.max(delta, Math.abs(d));
      });
      if (target.s === 0 && cap.s < 0.02) cap.s = 0;
      capBridge.invalidate();
      if (delta > 0.0005) followId = requestAnimationFrame(follow);
    };
    const startFollow = () => {
      if (!followId) followId = requestAnimationFrame(follow);
    };

    let rafId = 0;
    const onScroll = () => {
      const now = performance.now();
      const dy = window.scrollY - lastY;
      cap.velocity = (dy / Math.max(1, now - lastT)) * 1000;
      lastY = window.scrollY;
      lastT = now;
      clearTimeout(velTimer);
      velTimer = window.setTimeout(() => {
        cap.velocity = 0;
        capBridge.invalidate();
      }, 120);
      if (!rafId)
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          measure();
        });
    };
    const onLayout = () => {
      relayout();
      measure();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayout);
    // A altura das cenas muda ao ligar o modo com movimento, com fontes e imagens.
    const ro = new ResizeObserver(onLayout);
    ro.observe(root);
    document.fonts.ready.then(() => !cancelled && onLayout());
    // O capelo nasce pequeno e cresce quando a abertura entra.
    Object.assign(cap, target, { s: 0 });
    onLayout();

    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      capBridge.invalidate();
    };
    if (with3D) window.addEventListener("pointermove", onPointer, { passive: true });

    /* ---------- Rolagem suave (só com mouse ou trackpad) ---------- */
    let stopLenis = () => {};
    if (motion && window.matchMedia("(pointer: fine)").matches) {
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({ lerp: 0.1 });
        let id = requestAnimationFrame(function raf(t) {
          lenis.raf(t);
          id = requestAnimationFrame(raf);
        });
        stopLenis = () => {
          cancelAnimationFrame(id);
          lenis.destroy();
        };
      });
    }

    /* ---------- Tela de carregamento ---------- */
    const loader = document.querySelector<HTMLElement>("[data-loader]");
    const setLoad = (v: number) => loader?.style.setProperty("--load", String(v));
    const timeout = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const pageLoaded = document.readyState === "complete" ? Promise.resolve() : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
    const capLoaded = with3D ? new Promise<void>((r) => (capReady.current = r)) : Promise.resolve();
    if (with3D) {
      setLoad3D(true);
    }
    const steps = [document.fonts.ready.then(() => setLoad(0.35)), pageLoaded.then(() => setLoad(0.6)), capLoaded.then(() => setLoad(0.9))];
    // A tela fica pelo menos ~2 s, para dar tempo de ver "Espaço Aluno"; depois a
    // barra completa, a palavra sobe, a tela sobe e a abertura entra (data-entered).
    const MIN_LOADER_MS = 2000;
    let enterTimer = 0;
    Promise.race([Promise.all(steps), timeout(5000)])
      .then(() => timeout(Math.max(0, MIN_LOADER_MS - performance.now())))
      .then(() => {
        if (cancelled || !loader) return;
        setLoad(1);
        enterTimer = window.setTimeout(() => {
          loader.dataset.done = "";
          enterTimer = window.setTimeout(() => {
            entered = true;
            root.dataset.entered = "";
            measure();
          }, 450);
        }, 550);
      });

    return () => {
      cancelled = true;
      clearTimeout(enterTimer);
      delete root.dataset.entered;
      revealIO?.disconnect();
      playIO?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayout);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(followId);
      clearTimeout(velTimer);
      stopLenis();
      delete root.dataset.flip;
      delete root.dataset.motion;
      delete root.dataset["3d"];
      ["--bg", "--fg"].forEach((p) => html.style.removeProperty(p));
      delete html.dataset.scene;
    };
  }, []);

  // Fora da história (rodapé), o canvas some e para de desenhar.
  useEffect(() => {
    if (!load3D || !rootRef.current) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting), { threshold: 0 });
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, [load3D]);

  if (!load3D) return null;
  return (
    <div className={s.capLayer} data-ready={ready} data-hidden={!onScreen} aria-hidden="true">
      <Cap3D
        onReady={() => {
          setReady(true);
          if (rootRef.current) rootRef.current.dataset["3d"] = "on";
          capBridge.invalidate();
          // Um quadro desenhado antes de liberar a tela de carregamento.
          requestAnimationFrame(() => requestAnimationFrame(() => capReady.current()));
        }}
      />
    </div>
  );
}
