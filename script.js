{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Remember choices in this browser only. The page still works if storage is unavailable.
  const KEY = 'weed-or-not';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

  // Think, See, Play, Do
  const toggle = (id, open) => {
    $(`#${id}-btn`).setAttribute('aria-expanded', open);
    $(`#${id}-panel`).hidden = !open;
  };
  $$('.step').forEach(s => $(`#${s.id}-btn`).addEventListener('click', e =>
    toggle(s.id, e.currentTarget.getAttribute('aria-expanded') !== 'true')));

  // Teacher Notes tabs
  const tabs = $$('[role=tab]');
  const show = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next); next.focus();
    });
  });

  // Links such as #do or #assessments open the right section
  const go = id => {
    const el = id && document.getElementById(id);
    if (!el) return;
    if (el.matches('.step')) { toggle(id, true); el.scrollIntoView(); }
    if (el.matches('[role=tabpanel]')) { show($(`#${id}-tab`)); $('#teacher-notes').scrollIntoView(); }
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); go(a.hash.slice(1));
  }));
  addEventListener('hashchange', () => go(location.hash.slice(1)));
  go(location.hash.slice(1));

  // Mystery patches
  const roles = ['Pioneer helper', 'Adapted resident', 'Invasive competitor'];
  $$('[data-patch]').forEach(box => {
    const p = box.dataset.patch;
    box.innerHTML = roles.map((r, i) =>
      `<label><input type="radio" name="patch-${p}" id="patch-${p}-${i}" value="${r}"><span>${r}</span></label>`).join('');
  });

  // Prediction, shown again in Do
  const recall = () => {
    const el = $('#recall'), why = (saved.because || '').trim();
    el.hidden = !saved.clear;
    if (saved.clear) el.textContent = `You predicted: ${saved.clear}${why ? ', because ' + why : ''}`;
  };
  $$('input[type=radio]').forEach(r => {
    r.checked = saved[r.name] === r.value;
    r.addEventListener('change', () => { saved[r.name] = r.value; save(); recall(); });
  });
  $('#because').value = saved.because || '';
  $('#because').addEventListener('input', e => { saved.because = e.target.value; save(); recall(); });
  $('#predict').addEventListener('submit', e => e.preventDefault());
  recall();

  // The video and game play inside the page. Their covers are buttons, not links, so nothing opens a new window.
  // Exception: YouTube refuses to play in a page opened straight from a computer (file://), so there it opens YouTube.
  $$('[data-embed]').forEach(a => a.addEventListener('click', () => {
    if (location.protocol === 'file:' && a.dataset.embed.includes('youtube')) return void $('#see .under a').click();
    const f = document.createElement('iframe');
    f.src = a.dataset.embed; f.title = a.dataset.title;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    const video = a.closest('#video');
    a.replaceWith(f); f.focus();
    // Closing See stops the video
    if (video) $('#see-btn').addEventListener('click', () => f.replaceWith(a), { once: true });
  }));
}
