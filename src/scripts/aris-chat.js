/* A.R.I.S. — Client-side portfolio assistant (inspired by BrewedOps "Kape")
 * Zero paid APIs, zero data stored, answers strictly from Rex's live portfolio content.
 */

const SOUND_KEY = "rexbelly-aris-sound";
const REDUCED_MOTION = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_MOBILE = () => window.matchMedia("(max-width: 1099px)").matches;

const KNOWLEDGE = [
  {
    id: "figma",
    keywords: ["figma", "style guide", "brand style", "brand guide", "design system", "layers", "prototype"],
    body: [
      { p: "Yes — Rex builds **per-brand Figma style guides**, Shopify product pages, storefronts, and full direct-response funnels before development." },
      { p: "Editable client Figma files stay private to protect brand assets, but you can inspect **54 read-only boards grouped across 6 brands** right here — or ask Rex to walk through live layers on a call." },
    ],
    links: [
      { label: "Open Figma tab (54 boards)", action: "figma-proof" },
      { label: "Book a 30-min call ↗", href: "https://cal.com/rexbelly-zipagan-q0ekry/30min", external: true },
    ],
  },
  {
    id: "punkride",
    keywords: ["punkride", "scooter", "electric mobility"],
    body: [
      { p: "For **PunkRIDE**, Rex built and organized Shopify product pages and spec tables so shoppers can compare scooter and bike models side by side without hunting across tabs." },
    ],
    links: [
      { label: "Visit PunkRIDE ↗", href: "https://www.punkride.com/en-uk", external: true },
      { label: "Browse Projects", href: "#projects" },
    ],
  },
  {
    id: "tourflex",
    keywords: ["tour flex", "tourflex", "golf", "glove"],
    body: [
      { p: "For **Tour Flex**, Rex planned, wrote, designed, and built seven Shopify product pages — covering page layout, buyer-focused copy, custom graphics, and theme setup." },
    ],
    links: [
      { label: "Open page breakdown", action: "breakdown" },
      { label: "Visit Tour Flex ↗", href: "https://19thtourflex.com/", external: true },
    ],
  },
  {
    id: "winx",
    keywords: ["winx", "winx wheels", "motorcycle", "cycling"],
    body: [
      { p: "At **Winx Wheels**, Rex started as a web designer and grew into marketing and project management — maintaining the Shopify store, building product pages, running Funnelish funnels and Klaviyo campaigns, and coordinating creative assets." },
    ],
    links: [
      { label: "Visit Winx Wheels ↗", href: "https://winxwheels.com/", external: true },
      { label: "Read client reviews", href: "#about" },
    ],
  },
  {
    id: "garden",
    keywords: ["garden", "garden monkeys", "shoes", "overalls", "apron"],
    body: [
      { p: "For **Garden Monkeys**, Rex owned the Garden Shoes, Gardening Overalls, and Harvesting Apron product pages from customer research and outline through copy, imagery, and Shopify launch." },
    ],
    links: [
      { label: "Visit Garden Monkeys ↗", href: "https://www.gardenmonkeys.com/", external: true },
      { label: "Browse Projects", href: "#projects" },
    ],
  },
  {
    id: "funnels",
    keywords: ["ozzi", "mozzie", "neurosocks", "kenko", "funnel", "funnelish", "upsell", "oto", "advertorial", "presale"],
    body: [
      { p: "Rex has built complete **9-step Funnelish sales funnels** for **Ozzi Mozzie**, **NeuroSocks™**, and **Kenko Back Patches** — from advertorial/presale and sales page through checkout, five 1-click upsells, and the thank-you setup hub." },
    ],
    links: [
      { label: "Inspect Ozzi Mozzie folio", action: "ozzi" },
      { label: "See all Projects", href: "#projects" },
    ],
  },
  {
    id: "websites",
    keywords: ["tripninja", "censea", "evolve", "flooring", "webflow", "wordpress", "business website"],
    body: [
      { p: "Alongside Shopify, Rex builds responsive business websites including **TripNinja** (Webflow), **Censea Solutions** (accounting & advisory), and **Evolve Flooring** (WordPress)." },
    ],
    links: [
      { label: "Visit TripNinja ↗", href: "https://tripninja.io/", external: true },
      { label: "Browse Sites & Stores", href: "#projects" },
    ],
  },
  {
    id: "apps",
    keywords: ["app", "voltes", "snapflow", "extension", "password", "chrome", "edge", "macos", "software", "tool", "recorder", "screenshot"],
    body: [
      { p: "Rex also builds local-first software with zero cloud uploads:" },
      {
        ul: [
          "**SnapFlow** — Chrome & Edge extension for full-page capture, multi-device preview, and local screen recording.",
          "**Voltes IIV** — offline macOS password vault (Touch ID + AES-256-GCM) with a Chrome MV3 companion.",
        ],
      },
    ],
    links: [{ label: "Open Apps & Demos", href: "#apps" }],
  },
  {
    id: "cost",
    keywords: ["cost", "price", "pricing", "rate", "budget", "how much", "quote", "fee", "timeline", "how long", "turnaround"],
    body: [
      { p: "Pricing depends on scope — whether you need a single Shopify product page, a full business website, email campaigns, or a 9-step sales funnel." },
      { p: "Send your store link and goal, or book a quick 30-minute intro call, and Rex replies personally within **1–2 business days** with next steps and a clear quote." },
    ],
    links: [
      { label: "Book a 30-min call ↗", href: "https://cal.com/rexbelly-zipagan-q0ekry/30min", external: true },
      { label: "Go to Contact", href: "#contact" },
    ],
  },
  {
    id: "process",
    keywords: ["process", "workflow", "steps", "how does he work", "how do you work", "how he works", "start"],
    body: [
      { p: "Every project follows five clear steps:" },
      {
        ul: [
          "**01 Discovery** — goals, audience, and current site review.",
          "**02 Structure** — sitemap and section-by-section outline.",
          "**03 Design & build** — Shopify, Webflow, WordPress, or custom code.",
          "**04 Review** — tested together on desktop and mobile.",
          "**05 Launch** — launch checklist and next improvements.",
        ],
      },
    ],
    links: [
      { label: "Open page breakdown", action: "breakdown" },
      { label: "Go to Contact", href: "#contact" },
    ],
  },
  {
    id: "services",
    keywords: ["build", "service", "offer", "do", "help", "shopify", "website", "klaviyo", "email", "ad", "ads", "copy", "copywriting", "research", "design", "automation", "automations", "n8n", "zapier", "gohighlevel", "gempages", "pagefly", "elementor", "divi", "affinity", "premiere"],
    body: [
      { p: "Rex covers four connected areas:" },
      {
        ul: [
          "**Website & Shopify Development** — Shopify, Liquid, GemPages, PageFly, WordPress, Elementor, Divi, Webflow, Squarespace & Figma.",
          "**Product Research & Direct-Response Copy** — customer research, offers, product pages, email & ads (Funnelish, ClickFunnels, GoHighLevel, Systeme.io, DR Research Studio).",
          "**Email Marketing & Graphic Design** — Klaviyo, Mailchimp, Systeme.io, Photoshop, Affinity, Illustrator, Canva & Premiere Pro.",
          "**Marketing & Workflow Automations** — GoHighLevel, n8n & Zapier.",
        ],
      },
    ],
    links: [
      { label: "Explore Services", href: "#services" },
      { label: "See Selected Work", href: "#projects" },
    ],
  },
  {
    id: "projects",
    keywords: ["work", "project", "portfolio", "sample", "example", "best", "show me", "storefront", "product page", "case study"],
    body: [
      { p: "A few highlights from Rex's live work:" },
      {
        ul: [
          "**PunkRIDE** — Shopify storefront and model-comparison product pages.",
          "**Tour Flex** — 7 direct-response golf product pages, copy, and graphics.",
          "**Ozzi Mozzie, NeuroSocks™ & Kenko Back** — complete 9-step Funnelish sales funnels.",
          "**TripNinja, Censea & Evolve Flooring** — business websites.",
        ],
      },
    ],
    links: [
      { label: "Browse all Projects", href: "#projects" },
      { label: "Open Ozzi Mozzie folio", action: "ozzi" },
    ],
  },
  {
    id: "hire",
    keywords: ["hire", "contact", "book", "call", "meeting", "cal", "email", "whatsapp", "reach", "talk", "available", "availability"],
    body: [
      { p: "Rex is currently available for select projects and replies within **1–2 business days**." },
      { p: "You can send the quick form on the Contact tab, email **rexbelly.zipagan@gmail.com**, message on WhatsApp, or book a 30-minute intro call directly." },
    ],
    links: [
      { label: "Book a 30-min call ↗", href: "https://cal.com/rexbelly-zipagan-q0ekry/30min", external: true },
      { label: "Email Rex ↗", href: "mailto:rexbelly.zipagan@gmail.com?subject=Project%20inquiry", external: true },
      { label: "Open Contact tab", href: "#contact" },
    ],
  },
  {
    id: "about",
    keywords: ["who", "about", "experience", "background", "where", "based", "philippines", "location", "timezone", "review", "testimonial", "client", "years"],
    body: [
      { p: "**Rexbelly P. Zipagan** is based in the Philippines (`UTC+8`) with **15+ years** across e-commerce, web and graphic design, customer support, and team leadership." },
      { p: "Clients and teams from **Tour Flex**, **Winx Wheels**, **Fieldtrip Inc.**, and **FreshInk Communications** highlight his fast communication, detail, and hands-on versatility." },
    ],
    links: [
      { label: "Read About & Reviews", href: "#about" },
      { label: "Get in touch", href: "#contact" },
    ],
  },
];

const FALLBACK_REPLY = {
  body: [
    { p: "I only answer questions based on Rex's portfolio — his websites, Shopify work, funnels, services, pricing approach, and how to get in touch." },
    { p: "Try asking about his **projects**, **services**, **apps**, or **how to hire him**." },
  ],
  links: [
    { label: "See Projects", href: "#projects" },
    { label: "Explore Services", href: "#services" },
    { label: "Contact Rex", href: "#contact" },
  ],
};

function matchReply(rawText) {
  const q = rawText.toLowerCase().trim();
  let best = null;
  let bestScore = 0;

  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw)) score += kw.includes(" ") ? 3 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return bestScore > 0 ? best : FALLBACK_REPLY;
}

function appendRichText(parent, text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  for (const part of parts) {
    if (part.startsWith("**") && part.endsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = part.slice(2, -2);
      parent.append(strong);
    } else if (part.startsWith("`") && part.endsWith("`")) {
      const code = document.createElement("code");
      code.textContent = part.slice(1, -1);
      parent.append(code);
    } else if (part) {
      parent.append(document.createTextNode(part));
    }
  }
}

function createPopSound() {
  let ctx = null;
  return () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctx = ctx || new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.07);
    } catch {
      // Ignore blocked audio contexts
    }
  };
}

export function initArisChat() {
  const root = document.querySelector("[data-aris]");
  if (!root || root.dataset.arisReady === "1") return;
  root.dataset.arisReady = "1";

  const panel = root.querySelector(".aris__panel");
  const launcher = root.querySelector(".aris__launcher");
  const nudge = root.querySelector(".aris__nudge");
  const closeBtn = root.querySelector(".aris__close");
  const soundBtn = root.querySelector(".aris__sound");
  const thread = root.querySelector(".aris__thread");
  const form = root.querySelector(".aris__form");
  const input = root.querySelector(".aris__input");
  const sendBtn = root.querySelector(".aris__send");
  const mobileOpenBtn = document.querySelector("[data-aris-mobile-open]");
  const startersWrap = root.querySelector(".aris__starters");

  if (!panel || !launcher || !thread || !form || !input || !sendBtn) return;

  const playPop = createPopSound();
  let soundOn = true;
  try {
    soundOn = localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    soundOn = true;
  }

  const syncSoundUI = () => {
    if (!soundBtn) return;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.setAttribute("aria-label", soundOn ? "Turn chat sounds off" : "Turn chat sounds on");
    soundBtn.classList.toggle("is-muted", !soundOn);
  };
  syncSoundUI();

  soundBtn?.addEventListener("click", () => {
    soundOn = !soundOn;
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
    } catch {
      // ignore storage errors
    }
    syncSoundUI();
    if (soundOn) playPop();
  });

  let isOpen = false;
  let lastOpener = launcher;
  let typingNode = null;
  let replyTimer = 0;

  const setOpen = (next, opener) => {
    isOpen = next;
    root.classList.toggle("is-open", isOpen);
    panel.inert = !isOpen;
    launcher.setAttribute("aria-expanded", String(isOpen));
    mobileOpenBtn?.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      lastOpener = opener || lastOpener;
      nudge?.classList.remove("is-on");
      requestAnimationFrame(() => input.focus());
    } else {
      window.clearTimeout(replyTimer);
      typingNode?.remove();
      typingNode = null;
      lastOpener?.focus?.();
    }
  };

  launcher.addEventListener("click", () => setOpen(!isOpen, launcher));
  nudge?.addEventListener("click", () => setOpen(true, launcher));
  mobileOpenBtn?.addEventListener("click", () => setOpen(!isOpen, mobileOpenBtn));
  closeBtn?.addEventListener("click", () => setOpen(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) setOpen(false);
  });

  const scrollToBottom = () => {
    thread.scrollTop = thread.scrollHeight;
  };

  const handleInPageLink = (link) => {
    if (link.dataset.arisAction === "breakdown") {
      if (IS_MOBILE()) setOpen(false);
      document.querySelector("[data-breakdown-open]")?.click();
      return true;
    }
    if (link.dataset.arisAction === "ozzi") {
      if (IS_MOBILE()) setOpen(false);
      document.querySelector('[data-sales-funnel-open="ozzi-mozzie"]')?.click();
      return true;
    }
    if (link.dataset.arisAction === "figma-proof") {
      if (IS_MOBILE()) setOpen(false);
      document.querySelector("[data-figma-jump]")?.click();
      return true;
    }
    const href = link.getAttribute("href") || "";
    if (href.startsWith("#")) {
      const targetTab = document.querySelector(`[data-tab-target="${href.slice(1)}"]`);
      if (targetTab instanceof HTMLElement) {
        if (IS_MOBILE()) setOpen(false);
        targetTab.click();
        return true;
      }
    }
    return false;
  };

  thread.addEventListener("click", (event) => {
    const starter = event.target instanceof Element ? event.target.closest("[data-aris-prompt]") : null;
    if (starter) {
      sendQuestion(starter.getAttribute("data-aris-prompt") || starter.textContent || "");
      return;
    }
    const link = event.target instanceof Element ? event.target.closest("a.aris__link") : null;
    if (link && handleInPageLink(link)) {
      event.preventDefault();
    }
  });

  const appendUserMessage = (text) => {
    const li = document.createElement("li");
    li.className = "aris__msg aris__msg--mine";
    const bubble = document.createElement("div");
    bubble.className = "aris__bubble";
    bubble.textContent = text;
    li.append(bubble);
    thread.append(li);
    scrollToBottom();
  };

  const appendTyping = () => {
    const li = document.createElement("li");
    li.className = "aris__msg aris__msg--typing";
    li.setAttribute("aria-label", "A.R.I.S. is typing");
    li.innerHTML = `<div class="aris__bubble aris__typing"><span></span><span></span><span></span></div>`;
    thread.append(li);
    scrollToBottom();
    return li;
  };

  const appendBotReply = (reply) => {
    const li = document.createElement("li");
    li.className = "aris__msg";
    const bubble = document.createElement("div");
    bubble.className = "aris__bubble";

    for (const block of reply.body) {
      if (block.p) {
        const p = document.createElement("p");
        appendRichText(p, block.p);
        bubble.append(p);
      } else if (block.ul) {
        const ul = document.createElement("ul");
        for (const row of block.ul) {
          const item = document.createElement("li");
          appendRichText(item, row);
          ul.append(item);
        }
        bubble.append(ul);
      }
    }

    if (reply.links?.length) {
      const linksRow = document.createElement("div");
      linksRow.className = "aris__links";
      for (const link of reply.links) {
        const a = document.createElement("a");
        a.className = "aris__link";
        a.textContent = link.label;
        if (link.action) {
          a.href = "#";
          a.dataset.arisAction = link.action;
        } else {
          a.href = link.href;
          if (link.external) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
        }
        linksRow.append(a);
      }
      bubble.append(linksRow);
    }

    const meta = document.createElement("span");
    meta.className = "aris__meta";
    meta.textContent = "A.R.I.S.";
    li.append(bubble, meta);
    thread.append(li);
    scrollToBottom();
    if (soundOn) playPop();
  };

  const syncSendState = () => {
    sendBtn.disabled = input.value.trim().length === 0;
  };

  input.addEventListener("input", syncSendState);
  syncSendState();

  const sendQuestion = (raw) => {
    const text = raw.trim();
    if (!text) return;
    startersWrap?.remove();
    input.value = "";
    syncSendState();
    appendUserMessage(text);
    if (soundOn) playPop();

    window.clearTimeout(replyTimer);
    typingNode?.remove();
    const reply = matchReply(text);

    if (REDUCED_MOTION()) {
      appendBotReply(reply);
      return;
    }

    typingNode = appendTyping();
    replyTimer = window.setTimeout(() => {
      typingNode?.remove();
      typingNode = null;
      appendBotReply(reply);
    }, 340);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendQuestion(input.value);
  });

  // Gentle desktop speech-bubble nudge after initial load
  if (!IS_MOBILE() && !REDUCED_MOTION()) {
    window.setTimeout(() => {
      if (!isOpen) nudge?.classList.add("is-on");
    }, 450);
  } else if (!IS_MOBILE()) {
    nudge?.classList.add("is-on");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initArisChat, { once: true });
} else {
  initArisChat();
}
