const tabs = [...document.querySelectorAll('[role=tab]')];
const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
const board = document.querySelector('.board'), wide = matchMedia('(min-width:801px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let at = -1;

function show(i, save = true) {
  i = Math.max(0, Math.min(tabs.length - 1, i));
  if (i === at) return;
  at = i;
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; panels[j].hidden = j !== i; panels[j].classList.toggle('in', j === i); });
  board.style.setProperty('--i', i);
  if (!wide.matches) board.scrollTo({ left: tabs[i].offsetLeft - (board.clientWidth - tabs[i].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  if (save) try { history.replaceState(null, '', '#' + panels[i].id); } catch { /* sandboxed preview */ }
}
const fromHash = () => Math.max(0, panels.findIndex(p => '#' + p.id === location.hash));
show(fromHash(), false);
addEventListener('hashchange', () => show(fromHash(), false));
tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const step = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (!step || (!wide.matches && !board.contains(document.activeElement))) return;
  e.preventDefault(); show(at + step);
  if (board.contains(document.activeElement)) tabs[at].focus();
});

// One scroll gesture moves one project, however long the trackpad keeps coasting.
let last = 0, moved = 0;
addEventListener('wheel', e => {
  if (!wide.matches || e.ctrlKey) return;
  const box = e.target.closest?.('.what');
  if (box && (e.deltaY > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0)) return;
  const now = performance.now(), fresh = now - last > 140; last = now;
  if (Math.abs(e.deltaY) < 4 || now - moved < 450 || (!fresh && now - moved < 1100)) return;
  moved = now; show(at + Math.sign(e.deltaY));
}, { passive: true });

// Swipe sideways on a phone.
let sx = 0, sy = 0; const main = document.querySelector('main');
main.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
main.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.8) show(at - Math.sign(dx)); }, { passive: true });

const clock = document.getElementById('clock');
const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit', hour12: false }) + ' PT'; };
tick(); setInterval(tick, 10000);
