document.addEventListener('DOMContentLoaded', function() {
  const allBtn = document.getElementById('all-btn');
  const crtBtn = document.getElementById('crt-btn');
  const shrBtn = document.getElementById('shr-btn');
  const container = document.querySelector('.project-cards');
  if (!container) return;

  const rawCards = Array.from(container.querySelectorAll('[data-project-id]'));

  function toToggleElement(node) {
    if (!node) return null;
    if (node.classList && node.classList.contains('project-link')) return node;
    if (node.closest) {
      const linkAncestor = node.closest('a.project-link, .project-link');
      if (linkAncestor) return linkAncestor;
      const cardAncestor = node.closest('.pc, .project-card, .card, .project-item');
      if (cardAncestor) return cardAncestor;
    }
    return node;
  }

  // Map each computed toggle element to a single entry (dedupe by element)
  const seen = new Map();
  rawCards.forEach(c => {
    const el = toToggleElement(c);
    if (!el) return;
    const key = el; // element as key
    if (!seen.has(key)) seen.set(key, { orig: c, el });
  });
  const cards = Array.from(seen.values());

  function setActive(btn) {
    [allBtn, crtBtn, shrBtn].forEach(b => b && b.classList.remove('active'));
    if (btn) btn.classList.add('active');
  }

  function showAll() {
    cards.forEach(cObj => {
      try {
        cObj.orig.style.display = '';
        cObj.el.style.display = '';
        cObj.el.setAttribute('aria-hidden', 'false');
      } catch (e) { /* ignore unexpected DOM issues */ }
    });
    setActive(allBtn);
  }

  function showOwned() {
    cards.forEach(cObj => {
      try {
        const ownedRaw = cObj.orig.dataset.owned;
        const owned = String(typeof ownedRaw === 'undefined' ? '' : ownedRaw).toLowerCase();
        const show = (owned === 'true');
        cObj.orig.style.display = show ? '' : 'none';
        cObj.el.style.display = show ? '' : 'none';
        cObj.el.setAttribute('aria-hidden', show ? 'false' : 'true');
      } catch (e) { /* ignore unexpected DOM issues */ }
    });
    setActive(crtBtn);
  }

  function showShared() {
    cards.forEach(cObj => {
      try {
        const sharedRaw = cObj.orig.dataset.shared;
        const shared = String(typeof sharedRaw === 'undefined' ? '' : sharedRaw).toLowerCase();
        const show = (shared === 'true');
        cObj.orig.style.display = show ? '' : 'none';
        cObj.el.style.display = show ? '' : 'none';
        cObj.el.setAttribute('aria-hidden', show ? 'false' : 'true');
      } catch (e) { /* ignore unexpected DOM issues */ }
    });
    setActive(shrBtn);
  }

  if (allBtn) allBtn.addEventListener('click', (e) => { e.preventDefault(); showAll(); });
  if (crtBtn) crtBtn.addEventListener('click', (e) => { e.preventDefault(); showOwned(); });
  if (shrBtn) shrBtn.addEventListener('click', (e) => { e.preventDefault(); showShared(); });


  showAll();
});
