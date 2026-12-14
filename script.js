/* ===================== CONFIG – ezt szerkeszd ===================== */
const CONFIG = {
  name: "gtflvv",
  github: "gtflvv",
  discord: {
    username: "gtflv_r", // ezt másolja a vágólapra kattintáskor
    invite: "", // opcionális: discord.gg/... meghívó link (ha üres, csak másol)
  },
  typing: [
    "Java & Python developer",
    "building small useful things",
    "less talk, more code",
    "Hungary 🇭🇺",
  ],
  skills: [
    "Java",
    "Python",
    "CSS",
    "HTML",
    "JavaScript",
    "Plugins",
    "Automation",
  ],
  projects: [
    {
      name: "TargetHUD",
      desc: "Simple, fancy TargetHUD.",
      lang: "Java",
      stars: 2,
    },
    {
      name: "Freeze plugin",
      desc: "Minecraft server freeze plugin.",
      lang: "Java",
      stars: 1,
    },
    {
      name: "NovaAI",
      desc: "Desktop AI assistant.",
      lang: "Python",
      stars: 1,
    },
    {
      name: "SquadFinder",
      desc: "Squad finder web application.",
      lang: "HTML",
      stars: 1,
    },
    {
      name: "KexTools",
      desc: "Minecraft hacked client with utilities.",
      lang: "Java",
      stars: 1,
    },
  ],
};
/* ================================================================ */

const $ = (s) => document.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- cursor spotlight ---------- */
const root = document.documentElement;
let tx = innerWidth / 2,
  ty = innerHeight / 2,
  cx = tx,
  cy = ty;
addEventListener("pointermove", (e) => {
  tx = e.clientX;
  ty = e.clientY;
});
(function loop() {
  cx += (tx - cx) * 0.12;
  cy += (ty - cy) * 0.12;
  root.style.setProperty("--mx", cx + "px");
  root.style.setProperty("--my", cy + "px");
  requestAnimationFrame(loop);
})();

/* ---------- scramble text ---------- */
function scramble(el, finalText, duration = 900) {
  if (reduceMotion) {
    el.textContent = finalText;
    return;
  }
  const chars = "!<>-_\\/[]{}—=+*^?#01";
  const start = performance.now();
  (function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    const reveal = Math.floor(p * finalText.length);
    el.textContent = finalText
      .split("")
      .map((c, i) =>
        i < reveal ? c : chars[Math.floor(Math.random() * chars.length)],
      )
      .join("");
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = finalText;
  })(start);
}

/* ---------- enter screen ---------- */
const enter = $("#enter");
const main = $("#main");
document.body.classList.add("locked");

function openSite() {
  if (!enter.classList.contains("out")) {
    enter.classList.add("out");
    main.classList.remove("hidden");
    document.body.classList.remove("locked");
    scramble($("#name"), CONFIG.name, 1000);
    startTyping();
    revealProjects();
  }
}
enter.addEventListener("click", openSite);
enter.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") openSite();
});
enter.focus();

/* ---------- typing loop ---------- */
function startTyping() {
  const el = $("#typing");
  let i = 0,
    j = 0,
    deleting = false;
  (function tick() {
    const word = CONFIG.typing[i];
    el.textContent = word.slice(0, j);
    let delay = deleting ? 35 : 75;
    if (!deleting && j === word.length) {
      deleting = true;
      delay = 1500;
    } else if (deleting && j === 0) {
      deleting = false;
      i = (i + 1) % CONFIG.typing.length;
      delay = 350;
    } else j += deleting ? -1 : 1;
    setTimeout(tick, delay);
  })();
}

/* ---------- Budapest clock ---------- */
const fmt = new Intl.DateTimeFormat("hu-HU", {
  timeZone: "Europe/Budapest",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
function tickClock() {
  $("#clock").textContent = fmt.format(new Date()) + " CET";
}
tickClock();
setInterval(tickClock, 1000);

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- discord ---------- */
$("#discordBtn").addEventListener("click", async () => {
  const { username, invite } = CONFIG.discord;
  try {
    await navigator.clipboard.writeText(username);
    toast("Discord copied: " + username);
  } catch {
    toast("Discord: " + username);
  }
  if (invite) window.open(invite, "_blank", "noopener");
});

/* ---------- projects ---------- */
const grid = $("#grid");

function renderProjects() {
  grid.innerHTML = "";
  CONFIG.projects.forEach((p, i) => {
    const a = document.createElement("a");
    a.className = "proj";
    a.href = `https://github.com/${CONFIG.github}/${p.name}`;
    a.target = "_blank";
    a.rel = "noopener";
    a.style.transitionDelay = `${i * 80}ms`;
    a.innerHTML = `
      <div>
        <div class="proj-top"><span>${String(i + 1).padStart(2, "0")}</span><span>★ ${p.stars}</span></div>
        <div class="proj-name"></div>
        <div class="proj-desc"></div>
      </div>
      <div class="proj-bottom"><span class="proj-lang"></span><span class="proj-arrow">↗</span></div>`;
    a.querySelector(".proj-name").textContent = p.name;
    a.querySelector(".proj-desc").textContent = p.desc;
    a.querySelector(".proj-lang").textContent = p.lang;
    grid.appendChild(a);
  });
}

function revealProjects() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 },
  );
  document.querySelectorAll(".proj").forEach((el) => io.observe(el));
}

renderProjects();

/* optional: refresh stars/descriptions live from GitHub (silently ignored if it fails) */
fetch(`https://api.github.com/users/${CONFIG.github}/repos?per_page=100`)
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((repos) => {
    let changed = false;
    CONFIG.projects.forEach((p) => {
      const live = repos.find((r) => r.name === p.name);
      if (!live) return;
      p.stars = live.stargazers_count;
      if (live.description) p.desc = live.description;
      if (live.language) p.lang = live.language;
      changed = true;
    });
    if (changed) {
      renderProjects();
      if (!main.classList.contains("hidden")) revealProjects();
    }
  })
  .catch(() => {});

/* ---------- card tilt (desktop) ---------- */
if (!reduceMotion && matchMedia("(hover: hover)").matches) {
  const card = $("#card");
  const inner = card.querySelectorAll(".avatar-wrap, .name");
  card.addEventListener("pointermove", (e) => {
    const x = (e.clientX / innerWidth - 0.5) * 2;
    const y = (e.clientY / innerHeight - 0.5) * 2;
    inner.forEach((el, k) => {
      const d = k ? 6 : 10;
      el.style.transform = `translate(${x * d}px, ${y * d}px)`;
    });
  });
}

/* ---------- marquee + footer ---------- */
const mq = $("#marquee");
const row = CONFIG.skills.map((s) => `<span>${s} ✦</span>`).join("");
mq.innerHTML = row.repeat(4);
$("#year").textContent = new Date().getFullYear();
