(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"]')];
  const dialog = document.querySelector('#image-dialog');
  const dialogImage = dialog.querySelector('img');
  const dialogCaption = dialog.querySelector('p');
  const bar = document.querySelector('.progress span');
  let activeIndex = 0;
  let lastImage = null;

  function selectPanel(index, shouldScroll = false) {
    if (index < 0 || index >= panels.length) return;
    activeIndex = index;
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      tabs[i].setAttribute('aria-selected', String(i === index));
      tabs[i].tabIndex = i === index ? 0 : -1;
    });
    tabs[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (shouldScroll) document.querySelector('.nav-shell').scrollIntoView({ block: 'start' });
    updateProgress();
  }

  function readHash(shouldScroll) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
    const target = id ? document.getElementById(id) : null;
    const panel = target?.closest('[role="tabpanel"]');
    if (!panel) { selectPanel(0, false); return; }
    const index = panels.indexOf(panel);
    selectPanel(index, shouldScroll && target === panel);
    if (shouldScroll && target !== panel) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }

  function navigate(index) {
    if (index < 0 || index >= panels.length) return;
    const hash = '#' + panels[index].id;
    if (location.hash === hash) selectPanel(index, true);
    else location.hash = hash;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => navigate(index));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      navigate(next);
      tabs[next].focus({ preventScroll: true });
    });
  });
  document.querySelectorAll('[data-panel-index]').forEach(button => {
    button.addEventListener('click', () => navigate(Number(button.dataset.panelIndex)));
  });
  window.addEventListener('hashchange', () => readHash(true));
  function openImage(image) {
    lastImage = image;
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = image.alt;
    dialogCaption.textContent = image.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    dialog.showModal();
  }
  document.querySelectorAll('[data-zoom]').forEach(image => {
    image.addEventListener('click', () => openImage(image));
    image.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openImage(image); }
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => lastImage?.focus({ preventScroll: true }));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.querySelector('[data-print]').addEventListener('click', () => window.print());
  function updateProgress() {
    const panel = panels[activeIndex];
    const rect = panel.getBoundingClientRect();
    const travel = Math.max(1, panel.offsetHeight - window.innerHeight + 70);
    const progress = Math.max(0, Math.min(1, (70 - rect.top) / travel));
    bar.style.width = (progress * 100).toFixed(1) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  readHash(Boolean(location.hash));
})();
