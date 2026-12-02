/* UI enhancements; service content and ordering stay in index.html. */
(() => {
  const skip = document.querySelector('#skipContent');
  const announcement = document.querySelector('#slideAnnouncement');
  const messages = {
    es: { skip: 'Saltar al contenido', required: 'Completa este campo.', email: 'Introduce un correo electrónico válido.', phone: 'Introduce un teléfono de al menos 7 caracteres.', format: 'Revisa el formato de este campo.', short: 'Completa la longitud mínima indicada.' },
    en: { skip: 'Skip to content', required: 'Complete this field.', email: 'Enter a valid email address.', phone: 'Enter a phone number with at least 7 characters.', format: 'Check the format of this field.', short: 'Enter the minimum number of characters required.' }
  };
  const text = () => messages[document.documentElement.lang] || messages.es;
  function focusContent() {
    const target = slides[current].querySelector('h1,h2');
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  skip.addEventListener('click', event => { event.preventDefault(); focusContent(); });

  // Never intercept editing, the service menu, or the appointment calendar.
  hero.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!event.target.matches('.slide-side-arrow,.slide.active h1,.slide.active h2')) return;
    const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const fromHeading = event.target.matches('h1,h2');
    go(current + delta);
    if (fromHeading) focusContent();
    announceSlide();
  });
  function announceSlide() {
    announcement.textContent = `${current + 1} / ${slides.length} · ${slides[current].getAttribute('aria-label')}`;
  }
  hero.addEventListener('click', event => {
    if (event.target.closest('[data-slide-step],[data-target-slide],.cta,#openContact')) announceSlide();
  });
  function syncKeyboardFocus() {
    const focused = document.activeElement;
    hero.dataset.keyboardFocus = String(hero.contains(focused) && focused.matches(':focus-visible'));
    restartAutoplay();
  }
  hero.addEventListener('focusin', syncKeyboardFocus);
  hero.addEventListener('focusout', () => requestAnimationFrame(syncKeyboardFocus));

  // Native dialogs provide focus containment and Escape; pause their background.
  document.querySelectorAll('dialog').forEach(dialog => {
    let opener;
    let wasOpen = dialog.open;
    document.addEventListener('click', event => {
      if (!dialog.open && event.target.closest('a,button')) opener = event.target.closest('a,button');
    }, true);
    new MutationObserver(() => {
      if (wasOpen === dialog.open) return;
      wasOpen = dialog.open;
      if (dialog === assistantDialog) assistantButton.setAttribute('aria-expanded', String(dialog.open));
      syncVideos();
      restartAutoplay();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.addEventListener('close', () => {
      if (opener?.isConnected && !opener.closest('[inert],[hidden]') && document.activeElement === document.body) {
        opener.focus({ preventScroll: true });
      }
    });
  });
  assistantButton.setAttribute('aria-expanded', String(assistantDialog.open));

  // Keep native browser validation, with persistent associated field messages.
  const fields = [...contactForm.querySelectorAll('input:not([type="checkbox"]),select')];
  const touched = new Set();
  function validateField(field) {
    const errorId = `${field.id}Error`;
    let error = document.getElementById(errorId);
    if (!error) {
      error = document.createElement('span');
      error.id = errorId;
      error.className = 'field-error';
      error.hidden = true;
      field.after(error);
      const ids = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
      ids.add(errorId);
      field.setAttribute('aria-describedby', [...ids].join(' '));
    }
    const invalid = !field.disabled && !field.validity.valid;
    error.hidden = !invalid;
    if (invalid) {
      field.setAttribute('aria-invalid', 'true');
      const key = field.validity.valueMissing ? 'required' : field.type === 'email' ? 'email' : field.type === 'tel' ? 'phone' : field.validity.tooShort ? 'short' : 'format';
      error.textContent = text()[key];
    } else {
      field.removeAttribute('aria-invalid');
      error.textContent = '';
    }
  }
  fields.forEach(field => {
    field.addEventListener('blur', () => { touched.add(field); validateField(field); });
    field.addEventListener('invalid', () => { touched.add(field); validateField(field); });
    field.addEventListener('input', () => { if (touched.has(field)) validateField(field); });
    field.addEventListener('change', () => { if (touched.has(field)) validateField(field); });
  });
  contactForm.addEventListener('reset', () => {
    touched.clear();
    contactForm.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
    contactForm.querySelectorAll('.field-error').forEach(error => { error.hidden = true; error.textContent = ''; });
  });

  // One Tab stop for dates; arrows move within and across visible months.
  function syncCalendarTabStop(preferred) {
    const days = [...appointmentDays.querySelectorAll('button:not(:disabled)')];
    const active = days.find(day => day.dataset.date === preferred) || days.find(day => day.getAttribute('aria-pressed') === 'true') || days[0];
    days.forEach(day => { day.tabIndex = day === active ? 0 : -1; });
  }
  new MutationObserver(() => syncCalendarTabStop(document.activeElement?.dataset.date)).observe(appointmentDays, { childList: true });
  appointmentDays.addEventListener('focusin', event => syncCalendarTabStop(event.target.dataset.date));
  appointmentDays.addEventListener('keydown', event => {
    const button = event.target.closest('[data-date]');
    if (!button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const date = new Date(`${button.dataset.date}T12:00:00`);
    const weekday = (date.getDay() + (lang === 'es' ? 6 : 0)) % 7;
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    date.setDate(date.getDate() + delta);
    const today = new Date();
    const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + appointmentWindowDays);
    const key = appointmentDateKey(date);
    if (key < appointmentDateKey(today) || key > appointmentDateKey(last)) return;
    if (date.getMonth() !== visibleAppointmentMonth.getMonth() || date.getFullYear() !== visibleAppointmentMonth.getFullYear()) {
      visibleAppointmentMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      renderAppointmentCalendar();
    }
    syncCalendarTabStop(key);
    appointmentDays.querySelector(`[data-date="${key}"]`)?.focus({ preventScroll: true });
  });
  new MutationObserver(() => {
    skip.textContent = text().skip;
    touched.forEach(validateField);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  skip.textContent = text().skip;
  syncCalendarTabStop();
})();
