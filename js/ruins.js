const stages = document.querySelector('.repair-steps');
const models = document.querySelectorAll('.repairs img');
stages.hidden = false;
stages.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  for (const button of stages.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', button === selected);
  }
  models.forEach(img => {
    const name = img.closest('figure').querySelector('figcaption').textContent;
    img.alt = name + ' · ' + selected.textContent;
    img.src = `images/ruins/process/${selected.dataset.stage}_${img.dataset.model}.png`;
  });
});
