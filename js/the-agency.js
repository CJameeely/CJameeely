(() => {
  const cover = document.querySelector(".agency-cover video");
  const gameplay = document.querySelector(".x-video video[controls]");
  const connection = navigator.connection;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        matchMedia("(prefers-reduced-data: reduce)").matches) {
      cover.pause();
      return;
    }
    if (!cover.src) {
      const format = cover.canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4";
      cover.src = "images/the-agency/intro." + format + "?v=lobby";
      cover.addEventListener("error", () => {
        if (cover.src.includes(".webm")) cover.src = "images/the-agency/intro.mp4?v=lobby";
      }, { once: true });
    }
    cover.play().catch(() => {});
  });
  observer.observe(cover);
  const preview = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    gameplay.poster = gameplay.dataset.poster;
    preview.disconnect();
  }, { rootMargin: "200px" });
  preview.observe(gameplay);
  window.addEventListener("hashchange", () => {
    if (document.querySelector("#work").hidden) gameplay.pause();
  });

  document.querySelectorAll(".x-zoomable").forEach(image => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        image.click();
      }
    });
  });
})();
