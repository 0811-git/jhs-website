'use strict';
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
const setIcon = (button, id) => $('use', button).setAttribute('href', '#' + id);

function remember(key, value) {
  try { localStorage.setItem('pxander-' + key, value); } catch {}
}
function setting(key) {
  try { return localStorage.getItem('pxander-' + key); } catch { return null; }
}

// These preferences are optional. Local file previews work with storage disabled.
const theme = $('.theme');
function applyTheme(isDark) {
  document.documentElement.classList.toggle('night', isDark);
  $('meta[name=theme-color]').content = isDark ? '#191a1b' : '#fcfbf7';
  const label = isDark ? '切换到浅色模式' : '切换到深色模式';
  theme.title = label;
  theme.setAttribute('aria-label', label);
  setIcon(theme, isDark ? 'light' : 'dark');
}
applyTheme(setting('theme') === 'dark');
theme.onclick = () => {
  const isDark = !document.documentElement.classList.contains('night');
  applyTheme(isDark);
  remember('theme', isDark ? 'dark' : 'light');
};

const menu = $('.menu');
const nav = $('#navigation');
function openMenu(show) {
  nav.classList.toggle('expanded', show);
  menu.setAttribute('aria-expanded', String(show));
  menu.setAttribute('aria-label', show ? '关闭导航' : '打开导航');
  setIcon(menu, show ? 'close' : 'menu');
}
menu.onclick = () => openMenu(!nav.classList.contains('expanded'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) openMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('expanded')) {
    openMenu(false);
    menu.focus();
  }
});
window.addEventListener('resize', () => openMenu(false));
window.addEventListener('pageshow', e => {
  if (e.persisted) applyTheme(setting('theme') === 'dark');
});

const projects = $('#projects');
if (projects) {
  const links = $$('a', nav);
  function activeSection() {
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    let id = 'home';
    for (const link of links) {
      if ($(link.hash).getBoundingClientRect().top <= window.innerHeight * .34) id = link.hash.slice(1);
    }
    if (bottom && window.scrollY > 50) id = 'about';
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', activeSection, { passive:true });
  window.addEventListener('resize', activeSection);
  window.addEventListener('pageshow', activeSection);
  activeSection();

  function layout(view) {
    projects.classList.toggle('rows', view === 'list');
    $$('[data-layout]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.layout === view)));
    activeSection();
  }
  $$('[data-layout]').forEach(btn => btn.onclick = () => {
    layout(btn.dataset.layout);
    remember('layout', btn.dataset.layout);
  });
  layout(setting('layout') === 'list' ? 'list' : 'grid');
}

const model = $('.cad-art');
if (model) {
  try {
    window.mountShaft?.(model);
  } catch (error) {
    console.warn('3D 预览不可用，保留静态插画。', error);
  }
  const toggle = $('[data-cad]');
  if (toggle && !model.classList.contains('cad-live')) {
    const guides = $('.guides', model);
    toggle.onclick = () => {
      guides.hidden = !guides.hidden;
      toggle.setAttribute('aria-pressed', String(!guides.hidden));
      toggle.textContent = guides.hidden ? '显示辅助线' : '隐藏辅助线';
    };
  }
}

// Only the printable resume uses a dialog. Project links use native navigation.
const dialog = $('dialog');
if (dialog) {
  const detail = $('#detail');
  const closeButton = $('.close');
  closeButton.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    document.documentElement.classList.remove('modal-open');
    detail.replaceChildren();
  };
  $$('[data-resume]').forEach(button => button.onclick = () => {
    $('.dialog-label').textContent = '个人简历';
    detail.replaceChildren($('#resume').content.cloneNode(true));
    $('[data-print]', detail).onclick = () => window.print();
    dialog.showModal();
    document.documentElement.classList.add('modal-open');
    dialog.scrollTop = 0;
    closeButton.focus({preventScroll:true});
  });
}

// Work in the tilted head's coordinates. The glasses never move with the eyes.
function trackPortraitEyes() {
  const eyes = $('.portrait .eyes');
  if (!eyes || !window.DOMPoint) return;

  const head = eyes.parentElement;
  const [left, right] = $$('ellipse', eyes);
  const cx = (left.cx.baseVal.value + right.cx.baseVal.value) / 2;
  const cy = (left.cy.baseVal.value + right.cy.baseVal.value) / 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pointer = null;
  let frame = 0;

  function reset() {
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
    eyes.style.removeProperty('transform');
  }
  function look() {
    frame = 0;
    const matrix = head.getScreenCTM();
    if (!matrix || !pointer || dialog.open || document.hidden || reduced.matches) return reset();
    const local = pointer.matrixTransform(matrix.inverse());
    const dx = local.x - cx;
    const dy = local.y - cy;
    // Approach the edge gradually. A shared offset keeps both eyes aligned.
    const distance = Math.hypot(dx, dy, 105);
    if (!Number.isFinite(distance)) return reset();
    const x = 12 * dx / distance;
    const y = 9 * dy / distance;
    eyes.style.transform = 'translate(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px)';
  }
  function schedule() {
    if (pointer && !frame) frame = requestAnimationFrame(look);
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || dialog.open) return;
    pointer = new DOMPoint(event.clientX, event.clientY);
    schedule();
  }, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', reset);
  dialog.addEventListener('focusin', reset);
  reduced.addEventListener('change', reset);
}
trackPortraitEyes();
