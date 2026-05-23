document.addEventListener('DOMContentLoaded', () => {
  const speedLabels = ['SLOW', 'NORMAL', 'FAST', 'FASTER', 'MAX'];
  const speedEl = document.getElementById('speed');
  const speedLabel = document.getElementById('speedLabel');
  const btnStart = document.getElementById('btnStart');
  const btnStop = document.getElementById('btnStop');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const countDeleted = document.getElementById('countDeleted');
  const countSkipped = document.getElementById('countSkipped');
  const countScanned = document.getElementById('countScanned');
  const chkNormal = document.getElementById('chkNormal');
  const chkRetweets = document.getElementById('chkRetweets');

  let running = false;

  // Set default dates: from 1 year ago to today
  const today = new Date();
  const yearAgo = new Date(today);
  yearAgo.setFullYear(today.getFullYear() - 1);
  const dateToEl = document.getElementById('dateTo');
  const dateFromEl = document.getElementById('dateFrom');
  if (dateToEl) dateToEl.value = today.toISOString().split('T')[0];
  if (dateFromEl) dateFromEl.value = yearAgo.toISOString().split('T')[0];

  speedEl?.addEventListener('input', () => {
    if (speedLabel && speedEl) speedLabel.textContent = speedLabels[speedEl.value - 1];
  });

  function setStatus(state, text) {
    if (!statusDot || !statusText) return;
    statusDot.className = 'dot' + (state ? ' ' + state : '');
    statusText.textContent = text;
  }

  async function ensureAndSend(tabId, message) {
    try {
      await chrome.tabs.sendMessage(tabId, message);
      return true;
    } catch (e) {
      try {
        await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
        await chrome.tabs.sendMessage(tabId, message);
        return true;
      } catch (e2) {
        return false;
      }
    }
  }

  btnStart?.addEventListener('click', async () => {
    const dateFrom = dateFromEl?.value;
    const dateTo = dateToEl?.value;

    if (!dateFrom || !dateTo) {
      setStatus('error', 'Please set both dates first.');
      return;
    }

    if (dateFrom > dateTo) {
      setStatus('error', '"From" date must be before "To" date.');
      return;
    }

    const deleteNormal = chkNormal?.checked || false;
    const deleteRetweets = chkRetweets?.checked || false;

    if (!deleteNormal && !deleteRetweets) {
      setStatus('error', 'Please select at least one option.');
      return;
    }

    const speedVal = parseInt(speedEl?.value || '2');
    const delayMap = { 1: 3000, 2: 2000, 3: 1200, 4: 800, 5: 500 };
    const delay = delayMap[speedVal];

    running = true;
    if (btnStart) btnStart.disabled = true;
    if (btnStop) btnStop.disabled = false;
    if (countDeleted) countDeleted.textContent = '0';
    if (countSkipped) countSkipped.textContent = '0';
    if (countScanned) countScanned.textContent = '0';
    setStatus('running', 'Starting...');

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || (!tab.url.includes('x.com') && !tab.url.includes('twitter.com'))) {
      setStatus('error', 'Please go to x.com first.');
      running = false;
      if (btnStart) btnStart.disabled = false;
      if (btnStop) btnStop.disabled = true;
      return;
    }

    const payload = {
      action: 'START',
      deleteNormal,
      deleteRetweets,
      dateFrom,
      dateTo,
      delay
    };

    const ok = await ensureAndSend(tab.id, payload);
    if (!ok) {
      setStatus('error', 'Could not reach content script. Reload the page and try again.');
      running = false;
      if (btnStart) btnStart.disabled = false;
      if (btnStop) btnStop.disabled = true;
    }
  });

  btnStop?.addEventListener('click', async () => {
    running = false;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await ensureAndSend(tab.id, { action: 'STOP' });
    } catch (e) {}
    setStatus('', 'Stopped by user.');
    if (btnStart) btnStart.disabled = false;
    if (btnStop) btnStop.disabled = true;
  });

  // Listen for progress updates from content script
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'PROGRESS') {
      if (countDeleted) countDeleted.textContent = msg.deleted;
      if (countSkipped) countSkipped.textContent = msg.skipped;
      if (countScanned) countScanned.textContent = msg.scanned;
      setStatus('running', msg.status);
    } else if (msg.type === 'DONE') {
      if (countDeleted) countDeleted.textContent = msg.deleted;
      if (countSkipped) countSkipped.textContent = msg.skipped;
      if (countScanned) countScanned.textContent = msg.scanned;
      setStatus('done', msg.status);
      running = false;
      if (btnStart) btnStart.disabled = false;
      if (btnStop) btnStop.disabled = true;
    } else if (msg.type === 'ERROR') {
      setStatus('error', msg.status);
      running = false;
      if (btnStart) btnStart.disabled = false;
      if (btnStop) btnStop.disabled = true;
    }
  });
});
