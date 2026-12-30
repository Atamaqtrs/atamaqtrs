// Gallery under the portfolio: one photo or video at a time, < > to step through.
// Items come from data/gallery.json and are shown in that order:
//   { "type": "image", "src": "assets/gallery/01.jpg" }
//   { "type": "video", "src": "assets/gallery/clip.mp4", "poster": "assets/gallery/clip.jpg" }
// ("poster" and "alt" are optional.)
document.addEventListener("DOMContentLoaded", async () => {
  const section = document.getElementById("gallery");
  const stage = document.getElementById("gallery-stage");
  const count = document.getElementById("gallery-count");
  if (!section || !stage || !count) return;

  let items = [];
  try {
    items = await (await fetch("data/gallery.json")).json();
  } catch (err) {
    console.error("Gallery: could not load data/gallery.json", err);
    return;
  }
  if (!items.length) return;
  let index = 0;

  const wrap = (i) => (i + items.length) % items.length;

  function show(i) {
    index = wrap(i);
    const item = items[index];
    const isVideo = item.type === "video";
    const el = document.createElement(isVideo ? "video" : "img");
    if (isVideo) {
      el.controls = true;
      el.playsInline = true;
      el.preload = "metadata";
      if (item.poster) el.poster = item.poster;
      el.addEventListener("play", () => musicController?.pause()); // don't talk over the MP3 player
    } else {
      el.alt = item.alt || `Gallery photo ${index + 1}`;
    }
    el.src = item.src;
    stage.querySelector("video")?.pause();
    stage.replaceChildren(el);
    count.textContent = `${index + 1} / ${items.length}`;
  }

  // Step, then fetch the two neighbouring photos so the next press is instant.
  function step(d) {
    show(index + d);
    for (const n of [items[wrap(index + 1)], items[wrap(index - 1)]]) {
      if (n.type !== "video") new Image().src = n.src;
    }
  }

  document.getElementById("gallery-prev").addEventListener("click", () => step(-1));
  document.getElementById("gallery-next").addEventListener("click", () => step(1));
  document.getElementById("gallery-viewer").addEventListener("keydown", (e) => {
    if (e.target.tagName === "VIDEO") return; // arrow keys seek there
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // Phones: swipe sideways.
  let start = null;
  stage.addEventListener("touchstart", (e) => {
    const t0 = e.touches[0];
    start = e.target.tagName === "VIDEO" || e.touches.length > 1 ? null : [t0.clientX, t0.clientY];
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start[0];
    const dy = e.changedTouches[0].clientY - start[1];
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });

  // Scrolling away stops a playing video.
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stage.querySelector("video")?.pause();
  }, { threshold: 0.2 }).observe(section);

  show(0);
});
