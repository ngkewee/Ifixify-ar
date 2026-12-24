// Store: a simple order list that becomes one message
(() => {
  const items = [...document.querySelectorAll('.goods > li')], bar = document.getElementById('basket'), order = document.getElementById('order'), toggle = document.getElementById('basketOpen');
  let bag = {}; try { bag = JSON.parse(localStorage.getItem('ifix-bag')) || {}; } catch { /* storage blocked: the list lasts for this visit */ }
  function draw() {
    let n = 0; const lines = [];
    items.forEach(li => {
      const q = bag[li.dataset.id] || 0; n += q;
      if (q) lines.push(`• ${q} × ${li.dataset.name} (${li.querySelector('.spec').textContent})`);
      li.querySelector('.add').hidden = q > 0; li.querySelector('.step').hidden = !q; li.querySelector('output').textContent = q;
    });
    bar.hidden = !n; if (!n) { order.hidden = true; toggle.setAttribute('aria-expanded', false); }
    document.getElementById('basketCount').textContent = `${n} item${n === 1 ? '' : 's'}`;
    document.getElementById('orderText').textContent = 'Hi I.Fixify, I would like to order:\n' + lines.join('\n') + '\n\nWhat is the price and delivery?';
    try { localStorage.setItem('ifix-bag', JSON.stringify(bag)); localStorage.setItem('ifix-order', JSON.stringify(lines)); } catch { /* as above */ }
  }
  const change = (id, d) => { bag[id] = Math.min(99, Math.max(0, (bag[id] || 0) + d)); draw(); };
  items.forEach(li => {
    const id = li.dataset.id;
    li.querySelector('.add').addEventListener('click', () => { change(id, 1); li.querySelector('.more').focus(); });
    li.querySelector('.more').addEventListener('click', () => change(id, 1));
    li.querySelector('.less').addEventListener('click', () => { change(id, -1); if (!bag[id]) li.querySelector('.add').focus(); });
  });
  // Large photo and details
  const look = document.getElementById('look'), L = id => document.getElementById('look' + id); let looking;
  items.forEach(li => li.querySelector('.zoom').addEventListener('click', () => {
    looking = li.dataset.id; const p = li.querySelectorAll('div > p'); L('Pic').src = li.querySelector('img').src; L('Name').textContent = li.dataset.name;
    L('Spec').textContent = p[0].textContent; L('Use').textContent = p[1].textContent; L('Know').textContent = li.dataset.know; look.showModal(); look.scrollTop = 0;
  }));
  L('Add').addEventListener('click', () => { change(looking, 1); look.close(); });
  look.addEventListener('click', e => { if (e.target === look || e.target.closest('.shut')) look.close(); });
  const kits = [...document.querySelectorAll('[data-kit]')], addKit = b => { b.dataset.kit.split(',').forEach(id => { if (!bag[id]) bag[id] = 1; }); draw(); b.querySelector('small').textContent = 'Added to your order'; };
  kits.forEach(b => b.addEventListener('click', () => addKit(b)));
  toggle.addEventListener('click', () => { order.hidden = !order.hidden; toggle.setAttribute('aria-expanded', !order.hidden); });
  const chips = document.querySelectorAll('.chips [data-cat]');
  chips.forEach(b => b.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', x === b));
    items.forEach(li => { li.hidden = b.dataset.cat !== 'all' && li.dataset.cat !== b.dataset.cat; });
  }));
  // Links from the home page and the tips (#kit-0, #add-ptfe) put a set or an item in the order once, then clean the address
  const [kind, id] = location.hash.slice(1).split(/-(.*)/);
  if (kind === 'kit' && kits[id]) addKit(kits[id]);
  if (kind === 'add' && items.some(li => li.dataset.id === id) && !bag[id]) bag[id] = 1;
  if (kind === 'kit' || kind === 'add') { history.replaceState(null, '', '#shelf'); document.getElementById('shelf').scrollIntoView(); }
  draw();
})();
