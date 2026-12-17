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
    link.textContent = 'Open on YouTube ↗';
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

const orb = document.querySelector('.orb');
if (orb) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)');
  function update() {
    if (reduced.matches || navigator.connection?.saveData || document.hidden || orb.getBoundingClientRect().bottom <= 0) {
      orb.pause();
      return;
    }
    if (!orb.src) {
      const type = orb.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
      orb.src = 'images/the-agency/intro.' + type;
      if (type === 'webm') orb.addEventListener('error', () => {
        orb.src = 'images/the-agency/intro.mp4';
        orb.play().catch(()=>{});
      }, {once:true});
    }
    orb.play().catch(()=>{});
  }
  new IntersectionObserver(update).observe(orb);
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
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
