/* jepoy.dev-inspired motion engine (zero dependencies).
 * 1. Spring magnetic pointer pull on primary/editorial CTAs (fine-pointer, non-reduced-motion only).
 * 2. Below-the-fold scroll blur-rise reveals (above-the-fold stays opacity: 1 immediately; clears inline styles on finish).
 * 3. Smooth tab-panel switch reveals + force-visible safeguard on tab/filter switches.
 */

const REDUCED_MOTION = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const EASE_OUT_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const MAGNETIC_SELECTOR = [
  ".hero .techno-cta--primary",
  ".funnel-cta",
  ".ed-editorial-btn",
  ".framework-primary-action",
  ".voltes-cta-primary",
].join(", ");

const REVEAL_SELECTOR = [
  ".dashboard-card",
  ".ed-zig-row",
  ".ed-ledger-row",
  ".funnel-spread",
  ".ed-ads-section .ad-pack-card",
  ".service-row",
  ".voltes-eng-card",
  ".framework-workflow-card",
].join(", ");

function isActuallyVisible(el) {
  if (!(el instanceof HTMLElement)) return false;
  if (el.hidden || el.closest("[hidden]")) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  return el.getClientRects().length > 0;
}

/* =====================================================================
 * 1. Spring Magnetic Pointer Pull (k=260, c=18, m=0.6)
 * ===================================================================== */

function initMagneticButtons() {
  if (!FINE_POINTER() || REDUCED_MOTION()) return;

  const STIFFNESS = 260;
  const DAMPING = 18;
  const MASS = 0.6;
  const MAX_X = 16;
  const MAX_Y = 12;

  const buttons = document.querySelectorAll(MAGNETIC_SELECTOR);
  buttons.forEach((btn) => {
    if (!(btn instanceof HTMLElement) || btn.dataset.magneticBound === "1") return;
    btn.dataset.magneticBound = "1";

    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let tx = 0;
    let ty = 0;
    let rafId = 0;
    let lastTime = 0;
    let hovering = false;

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const step = (now) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const ax = (-STIFFNESS * (x - tx) - DAMPING * vx) / MASS;
      const ay = (-STIFFNESS * (y - ty) - DAMPING * vy) / MASS;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;

      btn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

      const settled =
        Math.abs(x - tx) < 0.08 &&
        Math.abs(y - ty) < 0.08 &&
        Math.abs(vx) < 0.4 &&
        Math.abs(vy) < 0.4;

      if (settled) {
        rafId = 0;
        if (!hovering && tx === 0 && ty === 0) {
          btn.style.transform = "";
          x = 0;
          y = 0;
          vx = 0;
          vy = 0;
        } else {
          btn.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        }
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    const kick = () => {
      if (rafId) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    };

    btn.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || REDUCED_MOTION()) return;
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        hovering = true;
        tx = clamp(dx * 0.22, -MAX_X, MAX_X);
        ty = clamp(dy * 0.3, -MAX_Y, MAX_Y);
        kick();
      },
      { passive: true },
    );

    btn.addEventListener("pointerleave", () => {
      hovering = false;
      tx = 0;
      ty = 0;
      kick();
    });

    btn.addEventListener("blur", () => {
      hovering = false;
      tx = 0;
      ty = 0;
      kick();
    });
  });
}

/* =====================================================================
 * 2. Below-the-Fold Scroll Blur-Rise Reveals (WAAPI, zero stuck opacity: 0)
 * ===================================================================== */

function clearInlineMotion(el) {
  el.style.opacity = "";
  el.style.transform = "";
  el.style.filter = "";
  el.style.willChange = "";
}

function initScrollReveals() {
  if (REDUCED_MOTION() || !("IntersectionObserver" in window)) return;

  const useBlur = FINE_POINTER();
  const revealed = new WeakSet();
  const siblingBuckets = new WeakMap();

  const playReveal = (el, delayMs) => {
    if (revealed.has(el) || typeof el.animate !== "function") {
      revealed.add(el);
      clearInlineMotion(el);
      return;
    }
    revealed.add(el);

    const startFrame = useBlur
      ? { opacity: 0, transform: "translateY(28px)", filter: "blur(8px)" }
      : { opacity: 0, transform: "translateY(22px)" };
    const endFrame = useBlur
      ? { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" }
      : { opacity: 1, transform: "translateY(0px)" };

    const anim = el.animate([startFrame, endFrame], {
      duration: 1050,
      delay: delayMs,
      easing: EASE_OUT_EXPO,
      fill: "backwards",
    });

    const finish = () => clearInlineMotion(el);
    anim.addEventListener("finish", finish, { once: true });
    anim.addEventListener("cancel", finish, { once: true });
  };

  const getStaggerDelay = (el) => {
    const parent = el.parentElement;
    if (!parent) return 0;
    const now = performance.now();
    let bucket = siblingBuckets.get(parent);
    if (!bucket || now - bucket.time > 260) {
      bucket = { count: 0, time: now };
      siblingBuckets.set(parent, bucket);
    }
    const idx = Math.min(bucket.count, 5);
    bucket.count += 1;
    bucket.time = now;
    return idx * 80;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        observer.unobserve(el);
        if (!isActuallyVisible(el)) continue;
        // Skip anything already sitting comfortably inside the initial viewport on reveal burst
        playReveal(el, getStaggerDelay(el));
      }
    },
    { rootMargin: "0px 0px -4% 0px", threshold: 0.02 },
  );

  const targets = [...document.querySelectorAll(REVEAL_SELECTOR)];
  const vh = window.innerHeight || 900;

  for (const el of targets) {
    if (!(el instanceof HTMLElement)) continue;
    // Mark anything already visible above the fold on load as revealed immediately — never hide LCP/visible cards
    if (isActuallyVisible(el)) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        revealed.add(el);
        clearInlineMotion(el);
        continue;
      }
    }
    observer.observe(el);
  }

  return { revealed, observer, playReveal };
}

/* =====================================================================
 * 3. Tab Panel Switch Transitions & Visible Card Safeguard
 * ===================================================================== */

function initTabAndFilterMotion(revealApi) {
  const panels = document.querySelectorAll(".tab-panel");
  if (!panels.length) return;

  const ensurePanelVisibleCards = (panel) => {
    panel.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
      if (!(el instanceof HTMLElement)) return;
      clearInlineMotion(el);
      if (revealApi) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        if (isActuallyVisible(el) && rect.top < vh * 0.96) {
          revealApi.revealed.add(el);
          revealApi.observer.unobserve(el);
        }
      }
    });
    // Re-bind any magnetic CTAs that may now be ready
    initMagneticButtons();
  };

  const panelObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type !== "attributes" || m.attributeName !== "hidden") continue;
      const panel = m.target;
      if (!(panel instanceof HTMLElement) || panel.hidden) continue;

      ensurePanelVisibleCards(panel);

      if (!REDUCED_MOTION() && typeof panel.animate === "function") {
        const anim = panel.animate(
          [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 1, transform: "translateY(0px)" },
          ],
          {
            duration: 600,
            easing: EASE_OUT_EXPO,
          },
        );
        const done = () => {
          panel.style.opacity = "";
          panel.style.transform = "";
        };
        anim.addEventListener("finish", done, { once: true });
        anim.addEventListener("cancel", done, { once: true });
      }
    }
  });

  panels.forEach((panel) => {
    panelObserver.observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  });

  // When Projects filter pills change, guarantee all matching items remain crisp & visible immediately
  document.addEventListener("click", (e) => {
    const filterBtn = e.target instanceof Element ? e.target.closest("[data-project-filter]") : null;
    if (!filterBtn) return;
    requestAnimationFrame(() => {
      const projectsPanel = document.querySelector("#panel-projects");
      if (projectsPanel) ensurePanelVisibleCards(projectsPanel);
    });
  });
}

function initMotionFx() {
  if (typeof window === "undefined") return;
  if (document.documentElement.dataset.motionFxReady === "1") return;
  document.documentElement.dataset.motionFxReady = "1";

  initMagneticButtons();
  const revealApi = initScrollReveals();
  initTabAndFilterMotion(revealApi);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMotionFx, { once: true });
} else {
  initMotionFx();
}
