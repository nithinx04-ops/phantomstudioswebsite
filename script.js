const loader = document.querySelector(".loader");
const cursorGlow = document.querySelector(".cursor-glow");
const header = document.querySelector("[data-header]");
const canvas = document.querySelector("#particleField");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lastScroll = window.scrollY;
let particles = [];
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function splitHeroText() {
  const target = document.querySelector(".text-split");
  const text = target.textContent.trim();
  target.textContent = "";

  let charIndex = 0;
  text.split(" ").forEach((word, wordIndex, words) => {
    const wordSpan = document.createElement("span");
    wordSpan.className = "word";

    [...word].forEach((char) => {
      const span = document.createElement("span");
      span.className = "char";
      span.style.setProperty("--i", charIndex);
      span.textContent = char;
      wordSpan.appendChild(span);
      charIndex += 1;
    });

    target.appendChild(wordSpan);
    if (wordIndex < words.length - 1) target.append(" ");
  });
}

function revealOnScroll() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 8, 5) * 70}ms`;
    observer.observe(element);
  });
}

function countStats() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const number = entry.target;
        const goal = Number(number.dataset.count);
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / 1500, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          number.textContent = Math.round(goal * eased);
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        observer.unobserve(number);
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll("[data-count]").forEach((number) => observer.observe(number));
}

function setupHeader() {
  window.addEventListener(
    "scroll",
    () => {
      const current = window.scrollY;
      header.classList.toggle("is-scrolled", current > 18);
      header.classList.toggle("is-hidden", current > lastScroll && current > 180);
      lastScroll = current;
    },
    { passive: true }
  );
}

function setupMouseEffects() {
  window.addEventListener(
    "pointermove",
    (event) => {
      mouse = { x: event.clientX, y: event.clientY };
      cursorGlow.style.transform = `translate3d(${event.clientX - 288}px, ${event.clientY - 288}px, 0)`;
    },
    { passive: true }
  );

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${y * -7}deg) rotateY(${x * 9}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  document.querySelectorAll(".magnetic").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.08}px, ${y * 0.16}px)`;
    });

    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
  });
}

function setupParticles() {
  const density = window.innerWidth < 700 ? 32 : 72;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    particles = Array.from({ length: density }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.35,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      alpha: Math.random() * 0.55 + 0.15
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((p) => {
      const pullX = (mouse.x - window.innerWidth / 2) * 0.0008;
      const pullY = (mouse.y - window.innerHeight / 2) * 0.0008;
      p.x += p.vx + pullX;
      p.y += p.vy + pullY;

      if (p.x < -10) p.x = window.innerWidth + 10;
      if (p.x > window.innerWidth + 10) p.x = -10;
      if (p.y < -10) p.y = window.innerHeight + 10;
      if (p.y > window.innerHeight + 10) p.y = -10;

      ctx.beginPath();
      ctx.fillStyle = `rgba(238, 232, 220, ${p.alpha})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  draw();
}

document.querySelector(".contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button");
  const original = button.textContent;
  button.textContent = "Enquiry Ready";
  setTimeout(() => {
    button.textContent = original;
  }, 1800);
});

splitHeroText();
revealOnScroll();
countStats();
setupHeader();

if (!reduceMotion) {
  setupMouseEffects();
  setupParticles();
}

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("is-hidden"), 650);
});
