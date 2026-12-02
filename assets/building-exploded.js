/* Photographic storeys share one fixed camera; only the building layers move. */
(() => {
  const scene = document.querySelector('.engineering-building-scene');
  if (!scene) return;
  const source = 'assets/engineering-industrial-v4.webp';
  scene.style.setProperty('--building-cycle', `${Number(scene.closest('.slide').dataset.duration) || 9000}ms`);
  const points = list => list.map(p => p.join(',')).join(' ');
  const boundaries = [
    [[606,230],[1365,207],[1578,232]],
    [[606,323],[1365,309],[1578,329]],
    [[606,424],[1365,412],[1578,426]],
    [[606,521],[1365,523],[1578,529]],
    [[606,617],[1365,636],[1578,633]],
    [[606,736],[1365,758],[1578,738]]
  ];
  const roof = [[610,168],[838,132],[838,90],[997,75],[1000,100],
    [1026,100],[1026,14],[1046,14],[1046,100],[1077,97],[1077,62],
    [1101,59],[1101,92],[1135,82],[1131,35],[1294,25],[1311,76],
    [1340,82],[1340,62],[1393,54],[1428,60],[1428,99],[1578,170],
    [1578,190],[1365,212],[610,199]];
  const masks = [roof, ...boundaries.slice(0,-1).map((edge,i) => [...edge,...boundaries[i+1].toReversed()])];
  const defs = masks.map((p,i) => `<clipPath id="exploded-storey-${i}"><polygon points="${points(p)}"/></clipPath>`).join('');
  const floors = masks.map((_,i) => `<g class="exploded-storey" style="--separation:${-150+i*25}px;--depth:${i}"><g clip-path="url(#exploded-storey-${i})"><use href="#exploded-photo"/></g></g>`).join('');
  scene.innerHTML = `<svg class="engineering-exploded-media" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><image id="exploded-photo" href="${source}" width="1672" height="941"/><clipPath id="exploded-foundation"><polygon points="580,737 1365,758 1595,731 1595,820 1395,922 580,860"/></clipPath></defs><image href="assets/engineering-campus-v3.webp" width="1672" height="941" preserveAspectRatio="none"/><g transform="translate(330 160) scale(.78)">${defs}<g clip-path="url(#exploded-foundation)"><use href="#exploded-photo"/></g>${floors}</g></svg>`;
  const svg = scene.querySelector('svg');
  const compact = matchMedia('(max-width: 620px) and (orientation: portrait)');
  const frame = () => {
    svg.setAttribute('viewBox', compact.matches ? '650 0 1022 941' : '0 0 1672 941');
    svg.setAttribute('preserveAspectRatio', compact.matches ? 'xMidYMid meet' : 'xMidYMid slice');
  };
  compact.addEventListener('change', frame);
  frame();
})();
