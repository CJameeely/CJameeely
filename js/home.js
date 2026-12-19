/* Home cover and selected works */
(function () {
  var works = document.getElementById("works");
  if (works && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        works.classList.toggle("in-view", e.isIntersecting);
      });
    }, { threshold: 0.35 }).observe(works);
  } else if (works) {
    works.classList.add("in-view");
  }

  const title = document.querySelector('#sentence');
  const canvas = document.querySelector('#liquid');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 800px), (pointer: coarse)');
  const links = [], texts = [];
  for (const part of sentence) {
    if (part.type === 'break') {
      title.append(document.createElement('br'), ' ');
    } else if (part.type === 'text') {
      const node = document.createTextNode(part.value);
      texts.push({node, original: part.value});
      title.append(node);
    } else {
      const link = document.createElement('a');
      const image = new Image();
      image.src = part.src;
      image.alt = part.alt;
      link.href = part.href;
      link.dataset.work = part.id;
      link.append(image);
      title.append(link);
      links.push(link);
    }
  }

  let timer, step = 0, preview, navigation;
  function substitute() {
    if (step === idleWords.length) return;
    const [before, after] = idleWords[step++];
    texts.forEach(({node}) => node.data = node.data.replace(before, after));
    if (step < idleWords.length) timer = setTimeout(substitute, 4000);
  }
  function resetWords() {
    clearTimeout(timer);
    if (step) texts.forEach(({node,original}) => node.data = original);
    step = 0;
    if (!reduced.matches && !document.hidden && !preview)
      timer = setTimeout(substitute, 20000);
  }
  for (const event of ['pointermove','pointerdown','keydown','wheel','scroll','visibilitychange'])
    document.addEventListener(event, resetWords, {passive:true});

  // Match the sentence, rail and index by URL, even if their order changes.
  const entries = [...document.querySelectorAll('.nav-list a, .works-list a')];
  for (const entry of entries) {
    const work = links.find(link => link.href === entry.href);
    if (work) entry.dataset.work = work.dataset.work;
  }
  function color(link) {
    for (const item of [...links, ...entries]) {
      item.classList.toggle('lit', !!link && link.dataset.work === item.dataset.work);
    }
    canvas.dispatchEvent(new CustomEvent('workcolor', {detail:link?.dataset.work}));
  }
  // Touch screens have no persistent hover. Leave taps free for navigation.
  const rows = [...document.querySelectorAll('.works-list a')];
  let cycle, current = 0, scrollFrame;
  function mobileColor() {
    clearTimeout(cycle);
    if (!mobile.matches || document.hidden || preview) return;
    if (reduced.matches) return;
    const middle = innerHeight / 2;
    if (rows.length && works.getBoundingClientRect().top <= middle) {
      const distance = row => {
        const rect = row.getBoundingClientRect();
        return Math.abs(rect.top + rect.height / 2 - middle);
      };
      color(rows.reduce((a,b) => distance(a) < distance(b) ? a : b));
      return;
    }
    color(links[current]);
    cycle = setTimeout(() => {
      current = (current + 1) % links.length;
      mobileColor();
    }, 3400);
  }
  function refreshMobile() {
    clearTimeout(cycle);
    color(null);
    mobileColor();
  }
  window.addEventListener('scroll', () => {
    if (!mobile.matches || scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; mobileColor(); });
  }, {passive:true});
  mobile.addEventListener('change', refreshMobile);
  document.addEventListener('visibilitychange', mobileColor);
  window.addEventListener('pageshow', mobileColor);
  function cancel() {
    clearTimeout(cycle);
    clearTimeout(navigation);
    preview?.remove();
    preview = null;
    title.classList.remove('opening');
    color(null);
    resetWords();
  }
  function open(event) {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.currentTarget;
    if (mobile.matches || reduced.matches) return;
    event.preventDefault();
    if (preview) return;
    clearTimeout(timer);
    color(link);
    const image = link.firstElementChild;
    const rect = image.getBoundingClientRect();
    preview = image.cloneNode();
    preview.alt = '';
    preview.className = 'cover-zoom';
    document.body.append(preview);
    const target = preview.getBoundingClientRect();
    const grade = getComputedStyle(image).filter;
    preview.animate([{filter:grade}, {filter:'none'}], {duration:730});
    preview.animate([
      {transform:'translate('+(rect.x-target.x)+'px,'+(rect.y-target.y)+'px) scale('+rect.width/target.width+')'},
      {transform:'none'}
    ], {duration:580,easing:'cubic-bezier(.22,.75,.2,1)'});
    title.classList.add('opening');
    navigation = setTimeout(() => location.assign(link.href), 850);
  }
  for (const link of [...links, ...entries]) {
    link.addEventListener('pointerenter', () => {
      if (preview) return;
      if (mobile.matches && title.contains(link)) current = links.indexOf(link);
      if (mobile.matches) clearTimeout(cycle);
      color(link);
    });
    link.addEventListener('pointerleave', () => {
      if (preview) return;
      if (mobile.matches && !reduced.matches) mobileColor();
      else color(null);
    });
    link.addEventListener('focus', () => color(link));
    link.addEventListener('blur', () => { if (!preview) color(null); });
    if (title.contains(link)) link.addEventListener('click', open);
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { cancel(); return; }
    if (preview || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    if (!title.contains(e.target) && e.target !== document.body) return;
    if (title.getBoundingClientRect().bottom < 0) return;
    e.preventDefault();
    const current = links.indexOf(document.activeElement);
    const right = e.key === 'ArrowRight';
    const next = current < 0 ? (right ? 0 : links.length-1) : current + (right ? 1 : -1);
    links[(next + links.length) % links.length].focus();
  });
  window.addEventListener('pagehide', cancel);
  window.addEventListener('pageshow', resetWords);
  reduced.addEventListener('change', () => { cancel(); mobileColor(); });
  resetWords();
})();
