/* Classified public service brochures, supplied by NAITEL. */
(() => {
  const { services, groups } = naitelBrochures;
  const slideByService = { connectivity:0, ot:1, security:2, energy:3, datacenter:4, engineering:5, software:5, commercial:7 };
  let expandedCapabilities = new Set();
  let selectedScenario = 0;
  let visualObserver;
  const labels = {
    es:{details:'Ver detalles',eyebrow:'Servicios',close:'Cerrar detalles',contact:'Consultar sobre este servicio',share:'Copiar enlace',copied:'Enlace copiado',copy:'Copia este enlace',capabilities:'Capacidades',applications:'Aplicaciones',related:'Servicios relacionados',exploreCapability:'Ver capacidad'},
    en:{details:'View details',eyebrow:'Services',close:'Close details',contact:'Discuss this service',share:'Copy link',copied:'Link copied',copy:'Copy this link',capabilities:'Capabilities',applications:'Applications',related:'Related services',exploreCapability:'View capability'}
  };
  const keys = Object.keys(services);
  let selected = keys[0];
  let opener = null;
  let outsidePress = false;
  const panel = document.createElement('dialog');
  panel.id = 'serviceDetails';
  panel.className = 'service-details';
  panel.setAttribute('aria-labelledby','serviceDetailsTitle');
  panel.innerHTML = `<header class="service-panel-header"><span class="service-panel-brand">NAITEL<span aria-hidden="true"> / </span><span data-panel-label="eyebrow"></span></span><div class="service-panel-tools"><div class="service-panel-languages" aria-label="Idioma / Language"><button type="button" data-service-lang="es">ES</button><button type="button" data-service-lang="en">EN</button></div><button type="button" class="service-panel-close" data-panel-label-aria="close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div></header><div class="service-panel-body" tabindex="0"></div><footer class="service-panel-footer"><div class="service-panel-footer-actions"><button type="button" class="service-panel-contact"><span data-panel-label="contact"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button><button type="button" class="service-panel-share" data-panel-label-aria="share"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m10 14 4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 8a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1" transform="translate(1 0) scale(.9)"/></svg></button></div><p class="service-share-status" role="status" aria-atomic="true"></p><input class="service-share-link" type="text" readonly hidden></footer>`;
  document.body.append(panel);
  panel.insertAdjacentHTML('afterbegin','<div class="service-panel-scene" aria-hidden="true"><video muted loop playsinline preload="none" tabindex="-1"></video></div>');
  const scene = panel.querySelector('.service-panel-scene');
  const sceneVideo = scene.querySelector('video');
  sceneVideo.muted = true;
  const backgrounds = {
    connectivity:['earth-network.webm','earth-network.webp'],
    ot:['industrial-robot-loop.mp4','industrial-robot.jpg'],
    security:['cctv-tracking.webm','cctv-tracking.webp'],
    energy:['energy-continuity.webm','energy-continuity.webp'],
    datacenter:['data-center.webm','data-center.webp'],
    engineering:['engineering-projects.webm','engineering-projects.webp'],
    software:['earth-network.webm','earth-network.webp'],
    commercial:['contact-meeting.webm','contact-meeting.webp']
  };
  const body = panel.querySelector('.service-panel-body');
  const status = panel.querySelector('.service-share-status');
  const shareLink = panel.querySelector('.service-share-link');
  const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'es';

  const triggers = keys.filter(key => key !== 'software').map(key => {
    const cta = key === 'commercial' ? document.querySelector('.slide[data-slide="7"] .cta') : document.querySelector(`.slide .cta[data-service="${key}"]`);
    const group = document.createElement('div');
    group.className = 'service-actions';
    cta.before(group);
    group.append(cta);
    const link = document.createElement('a');
    link.className = 'service-details-trigger';
    link.href = `?servicio=${key}`;
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls',panel.id);
    link.dataset.serviceDetails = key;
    link.innerHTML = `<span></span>${icon('M12 5v14M5 12h14')}`;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      openDetails(key,true);
    });
    group.append(link);
    return link;
  });

  function serviceUrl(key = selected) {
    const url = new URL(location.href);
    url.searchParams.set('servicio',key);
    url.searchParams.set('idioma',language());
    return url;
  }
  function render() {
    const lang = language();
    const text = labels[lang];
    const data = services[selected][lang];
    const group = groups[services[selected].group];
    const capabilities = naitelServiceExperience.capabilities(selected,lang,data);
    const experience = naitelServiceExperience.content(selected,lang);
    const scroll = body.scrollTop;
    panel.style.setProperty('--panel-accent','#76ddff');
    panel.querySelectorAll('[data-panel-label]').forEach(node => { node.textContent = text[node.dataset.panelLabel]; });
    panel.querySelectorAll('[data-panel-label-aria]').forEach(node => { node.setAttribute('aria-label',text[node.dataset.panelLabelAria]); node.title = text[node.dataset.panelLabelAria]; });
    panel.querySelectorAll('[data-service-lang]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.serviceLang===lang)));
    panel.querySelector('.service-panel-contact span').textContent = selected === 'commercial' ? (lang==='es'?'Solicitar diagnóstico sin costo':'Request an assessment at no cost') : text.contact;
    body.setAttribute('aria-label',data.name);
    const deck = capabilities.map(([title,,description],index) => {
      const open = expandedCapabilities.has(index);
      return `<article class="capability-card${open?' is-expanded':''}" data-capability-index="${index}"><button type="button" class="capability-head" data-capability-toggle="${index}" aria-expanded="${open}" aria-controls="capability-main-${index}"><span class="capability-icon">${icon(naitelServiceExperience.capabilityIcon(selected,index))}</span><strong class="capability-title">${title}</strong><span class="capability-plus" aria-hidden="true">+</span></button><div class="capability-reveal" id="capability-main-${index}" aria-hidden="${!open}"${open?'':' inert'}><div><p class="capability-description">${description}</p></div></div></article>`;
    }).join('');
    body.innerHTML = `<section class="service-panel-intro service-brochure-cover service-experience-cover service-bold-cover"><div class="service-panel-index"><span class="service-family-label">${group[lang]}</span></div><div class="service-cover-heading"><div class="service-cover-editorial"><h2 id="serviceDetailsTitle" tabindex="-1">${data.name}</h2><div class="service-panel-tags">${data.tags.map(tag=>`<span>${tag}</span>`).join('')}</div></div><div class="service-visual is-exploded" data-service-visual="${selected}" aria-hidden="true">${naitelServiceExperience.visual(selected)}</div></div></section><div class="service-main-content"><p class="service-main-description">${data.lead}</p><section class="service-main-capabilities"><h3>${text.capabilities}</h3><div class="service-capability-deck">${deck}</div></section><section class="service-applications"><h3>${text.applications}</h3><div class="service-scenario-options" role="group" aria-label="${text.applications}">${experience.scenarios.map(([name],index)=>`<button type="button" data-service-scenario="${index}" aria-pressed="${selectedScenario===index}">${name}<span class="scenario-selected-dot" aria-hidden="true"></span></button>`).join('')}</div><div class="service-scenario-response">${scenarioResponse()}</div></section><section class="service-related"><h3>${text.related}</h3><div>${services[selected].related.map(key=>`<a class="service-related-card" href="${serviceUrl(key).href}" data-brochure-service="${key}"><span class="service-catalog-icon">${icon(services[key].icon)}</span><span>${services[key][lang].name}</span><span class="service-card-arrow" aria-hidden="true">↗</span></a>`).join('')}</div></section></div>`;
    body.scrollTop = scroll;
    observeVisual();
    syncScene();
    status.textContent = '';
    shareLink.hidden = true;
    shareLink.setAttribute('aria-label',text.share);
    triggers.forEach(link=>{
      link.querySelector('span').textContent = text.details;
      link.setAttribute('aria-label',`${text.details}: ${services[link.dataset.serviceDetails][lang].name}`);
      link.href = serviceUrl(link.dataset.serviceDetails).href;
    });
  }
  function syncScene() {
    const [file,poster] = backgrounds[selected];
    if (sceneVideo.dataset.source !== file) {
      sceneVideo.pause();
      sceneVideo.removeAttribute('src');
      sceneVideo.dataset.source = file;
      sceneVideo.poster = `assets/${poster}`;
      scene.style.setProperty('--scene-poster',`url('assets/${poster}')`);
      scene.dataset.service = selected;
    }
    const staticMode = reducedMotion.matches || navigator.connection?.saveData;
    if (staticMode) {
      sceneVideo.pause();
      if (sceneVideo.hasAttribute('src')) { sceneVideo.removeAttribute('src'); sceneVideo.load(); }
      return;
    }
    if (!panel.open || document.hidden) { sceneVideo.pause(); return; }
    if (!sceneVideo.hasAttribute('src')) sceneVideo.src = `assets/${file}`;
    sceneVideo.play().catch(() => {});
  }
  function scenarioResponse() {
    const lang = language();
    const text = labels[lang];
    const [,,description,index] = naitelServiceExperience.content(selected,lang).scenarios[selectedScenario];
    return `<div class="scenario-response-copy" role="status" aria-live="polite" aria-atomic="true"><p>${description}</p></div><button type="button" class="scenario-capability-link" data-application-capability="${index}">${text.exploreCapability}<span aria-hidden="true">↗</span></button>`;

  }
  function observeVisual() {
    visualObserver?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    const visual = body.querySelector('.service-visual');
    visualObserver = new IntersectionObserver(([entry]) => visual.classList.toggle('is-paused',!entry.isIntersecting),{root:body,threshold:.05});
    visualObserver.observe(visual);
  }
  function setCapability(index,open) {
    if (open) expandedCapabilities.add(index); else expandedCapabilities.delete(index);
    body.querySelectorAll(`[data-capability-index="${index}"]`).forEach(card => {
      card.classList.toggle('is-expanded',open);
      card.querySelector('button').setAttribute('aria-expanded',String(open));
      const reveal = card.querySelector('.capability-reveal');
      reveal.setAttribute('aria-hidden',String(!open));
      reveal.inert = !open;
    });
  }
  body.addEventListener('click',event => {
    const capability = event.target.closest('[data-capability-toggle]');
    if (capability) { const index = Number(capability.dataset.capabilityToggle); setCapability(index,!expandedCapabilities.has(index)); return; }
    const scenario = event.target.closest('[data-service-scenario]');
    if (scenario) {
      selectedScenario = Number(scenario.dataset.serviceScenario);
      body.querySelectorAll('[data-service-scenario]').forEach(button => button.setAttribute('aria-pressed',String(Number(button.dataset.serviceScenario)===selectedScenario)));
      const response = body.querySelector('.service-scenario-response');
      response.innerHTML = scenarioResponse();
      if (!reducedMotion.matches) response.animate([{opacity:.5,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
      return;
    }
    const application = event.target.closest('[data-application-capability]');
    if (application) {
      const index = Number(application.dataset.applicationCapability);
      setCapability(index,true);
      const target = body.querySelector(`[data-capability-toggle="${index}"]`);
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest',behavior:reducedMotion.matches?'instant':'smooth'});
      return;
    }
    const link = event.target.closest('[data-brochure-service]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      openDetails(link.dataset.brochureService);
      history.replaceState(history.state,'',serviceUrl());
      return;
    }
  });
  function openDetails(key,push = false) {
    if (!services[key]) return;
    selected = key;
    if (!panel.open) opener = triggers.find(link => link.dataset.serviceDetails === key) || triggers.find(link => Number(link.closest('.slide').dataset.slide) === slideByService[key]);
    expandedCapabilities = new Set();
    selectedScenario = 0;
    body.replaceChildren();
    render();
    body.scrollTop = 0;
    if (push) history.pushState({ ...history.state, naitelService:true },'',serviceUrl(key));
    if (!panel.open) panel.showModal();
    syncScene();
    panel.querySelector('#serviceDetailsTitle').focus({preventScroll:true});
    syncVideos();
    restartAutoplay();
  }
  function requestClose() {
    if (panel.open) panel.close();
    if (history.state?.naitelService) history.back();
    else {
      const url = new URL(location.href);
      url.searchParams.delete('servicio');
      history.replaceState(history.state,'',url);
    }
  }
  function restoreOpener() {
    requestAnimationFrame(() => {
      if (!panel.open && opener?.isConnected && !opener.closest('[inert]') && document.activeElement === document.body) opener.focus({preventScroll:true});
    });
  }
  function route() {
    const url = new URL(location.href);
    const key = url.searchParams.get('servicio');
    if (!services[key]) { if (panel.open) panel.close(); restoreOpener(); return; }
    const requestedLanguage = url.searchParams.get('idioma');
    if (['es','en'].includes(requestedLanguage) && requestedLanguage !== language()) setLang(requestedLanguage);
    go(slideByService[key]);
    openDetails(key);
  }
  panel.querySelector('.service-panel-close').addEventListener('click',requestClose);
  panel.addEventListener('cancel',event => { event.preventDefault(); requestClose(); });
  panel.addEventListener('keydown',event => {
    if (event.key !== 'Tab') return;
    const controls = [...panel.querySelectorAll('button,a[href],summary,input,[tabindex="0"]')]
      .filter(node => !node.disabled && !node.closest('[hidden]') && node.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  const isOutside = event => { const rect = panel.getBoundingClientRect(); return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom; };
  panel.addEventListener('pointerdown',event => { outsidePress = event.target === panel && isOutside(event); });
  panel.addEventListener('click',event => { if (outsidePress && event.target === panel && isOutside(event)) requestClose(); outsidePress = false; });
  panel.addEventListener('close',() => {
    syncScene();
    syncVideos();
    restartAutoplay();
    restoreOpener();
  });
  panel.querySelector('.service-panel-contact').addEventListener('click',() => { const key = selected; requestClose(); openContact(key === 'commercial' ? undefined : key); });
  const contactButton = panel.querySelector('.service-panel-contact');
  contactButton.addEventListener('pointermove',event => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    const rect = contactButton.getBoundingClientRect();
    contactButton.style.setProperty('--contact-x',`${Math.round((event.clientX-rect.left)/rect.width*100)}%`);
  });
  contactButton.addEventListener('pointerleave',() => contactButton.style.removeProperty('--contact-x'));
  document.addEventListener('visibilitychange',() => { panel.toggleAttribute('data-backgrounded',document.hidden); syncScene(); });
  reducedMotion.addEventListener('change',syncScene);
  panel.querySelectorAll('[data-service-lang]').forEach(button => button.addEventListener('click',() => {
    setLang(button.dataset.serviceLang);
    history.replaceState(history.state,'',serviceUrl());
  }));
  panel.querySelector('.service-panel-share').addEventListener('click',async () => {
    const text = labels[language()];
    const url = serviceUrl().href;
    try { await navigator.clipboard.writeText(url); status.textContent = text.copied; }
    catch { shareLink.value = url; shareLink.hidden = false; shareLink.focus(); shareLink.select(); status.textContent = text.copy; }
  });
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  window.addEventListener('popstate',route);
  render();
  route();
})();
