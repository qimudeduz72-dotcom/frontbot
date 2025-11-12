<script src="/socket.io/socket.io.js"></script>

(() => {
  const socket = io(); // или io('https://your-host:port', { auth: { token }});

  // Клиентский allowlist доменов для iframe
  const CLIENT_ALLOWLIST = new Set(['example.com', 'trusted.example.com']);

  // ========== ROUTER команд ==========
  const commandRouter = {
    // payload: { url: 'https://...', options: {...} }
    window: async (payload, meta) => {
      if (!payload || !payload.url) throw new Error('no url');
      return openSafeIframe(payload.url, payload.options || {});
    },

    // payload: { fields: { name: '...', note: '...' } }
    fill: async (payload, meta) => {
      if (!payload || !payload.fields) throw new Error('no fields');
      // Только нечувствительные поля — валидируй сам
      const fields = payload.fields;
      if (fields.name !== undefined) document.querySelector('#name') && (document.querySelector('#name').value = String(fields.name));
      if (fields.note !== undefined) document.querySelector('#note') && (document.querySelector('#note').value = String(fields.note));
      return { filled: true };
    },

    // общий handler-переходник (можно добавлять другие команды)
  };

  // ========== SOCKET EVENTS ==========
  socket.on('connect', () => console.log('WS connected', socket.id));
  socket.on('disconnect', (reason) => console.log('WS disconnected', reason));
  socket.on('error', (e) => console.warn('WS error', e));

  // Сервер ретранслирует команду в виде { type: 'window'|'fill', payload: {...}, id?: 'uuid' }
  socket.on('command', async (msg) => {
    const cmdId = msg && msg.id ? msg.id : null;
    console.log('Received command', msg);

    // Basic validation
    if (!msg || !msg.type) {
      socket.emit('ack', { id: cmdId, status: 'error', error: 'invalid message' });
      return;
    }

    const handler = commandRouter[msg.type];
    if (!handler) {
      socket.emit('ack', { id: cmdId, status: 'error', error: 'unknown command' });
      return;
    }

    try {
      const result = await handler(msg.payload, { from: msg.from, socketId: socket.id });
      socket.emit('ack', { id: cmdId, status: 'ok', result });
    } catch (err) {
      console.error('Command handler error', err);
      socket.emit('ack', { id: cmdId, status: 'error', error: err.message || String(err) });
    }
  });

  // ========== IFRAME / UI HELPERS ==========
  function openSafeIframe(rawUrl, options = {}) {
    // Валидация URL
    let url;
    try {
      url = new URL(rawUrl);
    } catch (e) {
      throw new Error('invalid url');
    }

    if (!CLIENT_ALLOWLIST.has(url.hostname)) {
      throw new Error('url not allowed by client allowlist');
    }

    // Если уже есть, обновляем src
    const existing = document.querySelector('.ws-iframe-overlay');
    if (existing) {
      const iframe = existing.querySelector('iframe.ws-iframe');
      iframe.src = rawUrl;
      return { updated: true };
    }

    // Создаём overlay
    const overlay = document.createElement('div');
    overlay.className = 'ws-iframe-overlay';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999999
    });

    const wrap = document.createElement('div');
    wrap.className = 'ws-iframe-wrap';
    Object.assign(wrap.style, {
      width: options.width || '90%', height: options.height || '90%', maxWidth: '1200px',
      maxHeight: '800px', position: 'relative', background: '#fff', borderRadius: '8px', overflow: 'hidden'
    });

    const closeBtn = document.createElement('button');
    closeBtn.innerText = '✕';
    Object.assign(closeBtn.style, { position: 'absolute', top: '8px', right: '8px', zIndex: 3, padding: '6px 8px' });
    closeBtn.addEventListener('click', () => closeOverlay());

    const iframe = document.createElement('iframe');
    iframe.className = 'ws-iframe';
    iframe.src = rawUrl;
    // Очень строгий sandbox по умолчанию
    iframe.setAttribute('sandbox', ''); // полностью изолирован
    iframe.setAttribute('referrerpolicy', 'no-referrer');
    Object.assign(iframe.style, { width: '100%', height: '100%', border: '0', display: 'block' });

    wrap.appendChild(closeBtn);
    wrap.appendChild(iframe);
    overlay.appendChild(wrap);
    document.body.appendChild(overlay);

    // ESC для закрытия
    function onKey(e) { if (e.key === 'Escape') closeOverlay(); }
    document.addEventListener('keydown', onKey);

    function closeOverlay() {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    }

    // OPTIONAL: handshake через postMessage — только если iframe поддерживает
    window.addEventListener('message', function onMsg(e) {
      // Проверяем origin, чтобы не принимать произвольные сообщения
      if (e.origin !== url.origin) return;
      // Пример: iframe шлёт { type: 'ready' }
      if (e.data && e.data.type === 'ready') {
        // parent -> iframe (без чувствительных данных)
        iframe.contentWindow.postMessage({ type: 'parent:init', payload: { info: 'hello' } }, url.origin);
      }
    });

    return { opened: true };
  }

})();
