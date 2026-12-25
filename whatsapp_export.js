(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const main = document.querySelector('#main');
  if (!main) return alert('Open a chat first.');

  const getRows = () => [...main.querySelectorAll('div[data-id]')].filter((r) =>
    /^(true|false)_/.test(r.dataset.id) ||
    r.matches('.message-in, .message-out') ||
    r.querySelector('.message-in, .message-out, [data-pre-plain-text]'));

  let scroller = getRows()[0] || main.querySelector('[data-pre-plain-text]');
  while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 10 &&
         /auto|scroll/.test(getComputedStyle(scroller).overflowY))) {
    scroller = scroller.parentElement;
  }
  if (!scroller) return alert('Chat scroll area not found.');

  const banner = document.body.appendChild(document.createElement('div'));
  banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;' +
    'background:#111b21;color:#fff;font:16px system-ui;padding:12px;text-align:center';
  const label = banner.appendChild(document.createElement('div'));
  const bar = banner.appendChild(document.createElement('progress'));
  bar.style.width = '100%';
  bar.max = 100;
  const started = Date.now();
  const say = (text, pct) => {
    label.textContent = `${text} (${Math.round((Date.now() - started) / 1000)}s)`;
    if (pct === undefined) bar.removeAttribute('value'); else bar.value = pct;
  };
  window.__stopExport = false;

  // Phase 1: jump to the top until nothing new loads
  let stable = 0, last = '', loads = 0;
  say('Loading history...');
  while (stable < 15 && !window.__stopExport) {
    scroller.scrollTop = 80;
    await sleep(200);
    scroller.scrollTop = 0;
    [...main.querySelectorAll('button')]
      .find((b) => /older messages/i.test(b.innerText))?.click();
    await sleep(1800);
    const now = getRows()[0]?.dataset.id + '|' + scroller.scrollHeight;
    if (now === last) stable++; else { stable = 0; loads++; }
    last = now;
    say(`Loading history: ${loads} updates, ${stable}/15 checks with nothing new`);
  }

  // Phase 2: one pass down, saving messages in order
  const store = new Map();
  const collect = () => getRows().forEach((row) => {
    if (store.has(row.dataset.id)) return;
    const box = row.querySelector('[data-pre-plain-text]');
    let line = box
      ? box.dataset.prePlainText + box.innerText
      : row.innerText.replace(/\n+/g, ' ').trim();
    if (row.querySelector('audio, [data-icon="audio-play"]')) line += ' [Audio]';
    else if (row.querySelector('video, [data-icon="media-play"]')) line += ' [Video]';
    else if (row.querySelector('[data-icon^="document"]')) line += ' [Document]';
    else if (row.querySelector('img[src^="blob:"]')) line += ' [Image]';
    if (line.trim()) store.set(row.dataset.id, line.trim());
  });

  while (true) {
    await sleep(400);
    collect();
    const bottom = scroller.scrollTop + scroller.clientHeight;
    const pct = Math.min(100, Math.round((bottom / scroller.scrollHeight) * 100));
    say(`Saving: ${pct}%, ${store.size} messages`, pct);
    if (bottom >= scroller.scrollHeight - 5) break;
    scroller.scrollTop += Math.floor(scroller.clientHeight * 0.6);
  }

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([[...store.values()].join('\n')],
    { type: 'text/plain;charset=utf-8' }));
  a.download = 'chat.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  say(`Done: ${store.size} messages saved to chat.txt`, 100);
  setTimeout(() => banner.remove(), 8000);
})();
