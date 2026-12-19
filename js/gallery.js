const viewer = document.querySelector('dialog');
if (viewer) {
  const picture = viewer.querySelector('img');
  const photos = [...document.querySelectorAll('.expand')];
  let index;
  function show(i) {
    index = (i + photos.length) % photos.length;
    const img = photos[index].querySelector('img');
    picture.src = img.src;
    picture.alt = img.alt;
    picture.classList.toggle("process-photo", Boolean(img.closest(".making")));
  }
  photos.forEach((button,i) => {
    const img = button.querySelector('img');
    button.style.setProperty('--ratio', img.getAttribute('width') / img.getAttribute('height'));
    button.onclick = () => { show(i); viewer.showModal(); };
  });
  viewer.onclick = () => viewer.close();
  viewer.onkeydown = e => {
    if (e.key === 'ArrowRight') show(index+1);
    if (e.key === 'ArrowLeft') show(index-1);
  };
}

const localFilm = document.querySelector('.local-film');
if (localFilm) {
  const video = localFilm.querySelector('video');
  const play = localFilm.querySelector('button');
  play.hidden = false;
  video.controls = false;
  play.addEventListener('click', () => {
    video.controls = true;
    play.hidden = true;
    video.focus({preventScroll:true});
    video.play().catch(() => {
      play.hidden = false;
      video.controls = false;
    });
  });
}

const film = document.querySelector('[data-film]');
if (film) {
  film.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = document.title + ' film';
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + film.dataset.film + '?autoplay=1&rel=0&playsinline=1';
    const link = document.createElement('a');
    link.href = film.href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open on YouTube ';
    const arrow = document.createElement('i');
    arrow.className = 'link-arrow out';
    arrow.setAttribute('aria-hidden', 'true');
    link.append(arrow);
    film.parentElement.after(link);
    film.replaceWith(frame);
    frame.focus();
  });
}
const mast = document.querySelector('.mast');
function updateMast() {
  mast.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', updateMast, {passive:true});
updateMast();

const coverVideo = document.querySelector('.cover video[data-mp4]');
if (coverVideo) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)');
  let visible = false;
  function update() {
    if (!visible || reduced.matches || navigator.connection?.saveData || document.hidden) {
      coverVideo.pause();
      return;
    }
    if (!coverVideo.src) {
      const {mp4, webm} = coverVideo.dataset;
      if (webm && coverVideo.canPlayType('video/webm; codecs="vp9"')) {
        coverVideo.addEventListener('error', () => {
          coverVideo.src = mp4;
          update();
        }, {once:true});
        coverVideo.src = webm;
      } else {
        coverVideo.src = mp4;
      }
    }
    coverVideo.play().catch(() => {});
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(coverVideo);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
}

// Escape returns to the cover after following a homepage thumbnail.
if (document.querySelector('[data-work]') && document.referrer) {
  const from = new URL(document.referrer);
  if (from.origin === location.origin && ['/', '/index.html'].includes(from.pathname)) {
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !viewer?.open && !document.fullscreenElement) history.back();
    });
  }
}
