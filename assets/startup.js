/* Run before first paint; never wait for videos, fonts, or network requests. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || location.hash) return;
  root.classList.add('has-startup-intro');
  let intro, inertNodes = [], exitTimer, removalTimer, safetyTimer, waveFrame, finished = false, released = false;
  const release = () => {
    if (released) return;
    released = true;
    clearTimeout(exitTimer); clearTimeout(removalTimer); clearTimeout(safetyTimer);
    cancelAnimationFrame(waveFrame);
    inertNodes.forEach(([node, previous]) => { node.inert = previous; });
    inertNodes = [];
    root.classList.remove('has-startup-intro', 'is-startup-revealing');
    if (intro) intro.hidden = true;
    document.dispatchEvent(new Event('naitel:intro-complete'));
  };
  const finish = (immediate = false) => {
    if (finished) { if (immediate) release(); return; }
    finished = true;
    if (!intro || immediate) { release(); return; }
    // A curved light front carries the dark intro upward, uncovering the site.
    root.classList.remove('has-startup-intro');
    root.classList.add('is-startup-revealing');
    intro.classList.add('is-leaving');
    const edges = [...intro.querySelectorAll('.startup-wave-edge path')];
    const started = performance.now();
    const drawWave = now => {
      if (released) return;
      const t = Math.min(1, (now - started) / 980);
      const p = t * t * (3 - 2 * t);
      const amplitude = .085 * Math.sin(Math.PI * p);
      const points = Array.from({length:49}, (_,i) => {
        const x = i / 48;
        const y = 1.08 - 1.22 * p + amplitude * Math.sin(x * Math.PI * 1.65 - p * Math.PI * .9);
        return [x,y];
      });
      intro.style.clipPath = `polygon(0% 0%,100% 0%,${points.toReversed().map(([x,y])=>`${(x*100).toFixed(3)}% ${(y*100).toFixed(3)}%`).join(',')})`;
      edges.forEach((edge,index) => {
        const offset = index === 2 ? .017 : index === 3 ? .034 : 0;
        edge.setAttribute('d',points.map(([x,y],i)=>`${i?'L':'M'}${(x*1000).toFixed(2)} ${((y-offset)*1000).toFixed(2)}`).join(' '));
      });
      if (t < 1) waveFrame = requestAnimationFrame(drawWave);
      else release();
    };
    waveFrame = requestAnimationFrame(drawWave);
    removalTimer = setTimeout(release, 1040);
  };
  // Independent fail-safe: a failed setup can never leave the site hidden.
  safetyTimer = setTimeout(() => { finished = true; release(); }, 3300);
  document.addEventListener('DOMContentLoaded', () => {
    intro = document.querySelector('#startupIntro');
    if (!intro || finished) { release(); return; }
    intro.hidden = false;
    inertNodes = [...document.body.children].filter(node => node !== intro && node.tagName !== 'SCRIPT').map(node => [node, node.inert]);
    inertNodes.forEach(([node]) => { node.inert = true; });
    document.querySelector('#startupSkip').addEventListener('click', () => finish(true));
    document.addEventListener('keydown', event => { if (!finished && event.key === 'Escape') finish(true); });
    reduced.addEventListener('change', () => { if (reduced.matches) finish(true); });
    exitTimer = setTimeout(() => finish(), 1700);
  }, { once: true });
})();
