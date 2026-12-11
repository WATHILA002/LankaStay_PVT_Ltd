import { useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import '../utils/knowledge.js';
import { assetUrl } from '../utils/assetUrl';

export default function ElephantBot() {
  useEffect(() => {
    // Allow '/' locally and '/LankaStay_PVT_Ltd/' (with or without trailing slash) on GitHub Pages
    const path = window.location.pathname;
    const isHome =
      path === '/' ||
      path === '/LankaStay_PVT_Ltd' ||
      path === '/LankaStay_PVT_Ltd/';
    if (!isHome) return;

    const KB = window.LANKA_KB || {};
    const CFG = window.EBOT || {};
    const BOTTOM_OFFSET = CFG.bottomOffset || 0;
    const GRAVITY = 0.8;
    const FLOOR_GAP = 6;
    const DRAG_THRESHOLD = 6;

    const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};
    const API_BASE_URL = (env.VITE_API_URL || '').trim();
    const GEMINI_API_KEY = (env.VITE_GEMINI_API_KEY || '').trim();
    const isLocalHost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    const backendUrl = API_BASE_URL || (isLocalHost ? 'http://127.0.0.1:8000' : '');
    const geminiClient = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

    const REQUEST_TIMEOUT_MS = 45000;
    const chatHistory = [];

    const AYU_SYSTEM_PROMPT =
      'You are Ayu, the friendly elephant-themed travel assistant for LankaStay (Lanka Stay / LankaGo (Pvt) Ltd) in Sri Lanka. ' +
      'Help travelers with Sri Lanka destinations, monsoon and seasonal weather advice, hotels, routes, packing, culture, and trip planning. ' +
      'Keep answers clear, helpful, and concise. Match the user\'s language (English, Sinhala, or Tamil) when appropriate.';

    const SVG =
      '<svg class="el" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g class="el-all">' +
      '<path class="tail" d="M84 98 q16 2 12 22" fill="none" stroke="#8fa6cb" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="leg leg-l"><rect x="40" y="104" width="17" height="28" rx="8.5" fill="#9db2d3"/><ellipse cx="48.5" cy="130" rx="8" ry="3.5" fill="#fff" opacity=".85"/></g>' +
      '<g class="leg leg-r"><rect x="63" y="104" width="17" height="28" rx="8.5" fill="#9db2d3"/><ellipse cx="71.5" cy="130" rx="8" ry="3.5" fill="#fff" opacity=".85"/></g>' +
      '<rect x="32" y="72" width="56" height="46" rx="23" fill="#a9bddb"/>' +
      '<path d="M38 84 h44 v24 q-22 9 -44 0z" fill="#b3262f"/>' +
      '<path d="M38 84 h44" stroke="#f0b429" stroke-width="3"/>' +
      '<path d="M40 106 q20 8 40 0" fill="none" stroke="#f0b429" stroke-width="2.5" stroke-dasharray="3 3"/>' +
      '<circle cx="60" cy="95" r="4" fill="#f0b429"/>' +
      '<g class="ear ear-l"><ellipse cx="24" cy="48" rx="21" ry="26" fill="#8fa6cb"/><ellipse cx="25.5" cy="49" rx="12.5" ry="18" fill="#f6bccb"/></g>' +
      '<g class="ear ear-r"><ellipse cx="96" cy="48" rx="21" ry="26" fill="#8fa6cb"/><ellipse cx="94.5" cy="49" rx="12.5" ry="18" fill="#f6bccb"/></g>' +
      '<circle cx="60" cy="50" r="32" fill="#a9bddb"/>' +
      '<circle cx="41" cy="62" r="6" fill="#f6bccb" opacity=".85"/>' +
      '<circle cx="79" cy="62" r="6" fill="#f6bccb" opacity=".85"/>' +
      '<g class="eyes eyes-open">' +
        '<circle cx="48" cy="48" r="4.8" fill="#2b2d42"/><circle cx="72" cy="48" r="4.8" fill="#2b2d42"/>' +
        '<circle cx="49.6" cy="46.2" r="1.7" fill="#fff"/><circle cx="73.6" cy="46.2" r="1.7" fill="#fff"/>' +
      '</g>' +
      '<g class="eyes eyes-worried">' +
        '<circle cx="48" cy="48" r="7" fill="#fff"/><circle cx="72" cy="48" r="7" fill="#fff"/>' +
        '<circle cx="48" cy="50" r="3.4" fill="#2b2d42"/><circle cx="72" cy="50" r="3.4" fill="#2b2d42"/>' +
        '<path d="M40 38 l14 4 M80 38 l-14 4" stroke="#2b2d42" stroke-width="2.2" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="eyes eyes-dizzy" stroke="#2b2d42" stroke-width="2.6" stroke-linecap="round" fill="none">' +
        '<path d="M43 43 l10 10 M53 43 l-10 10"/><path d="M67 43 l10 10 M77 43 l-10 10"/>' +
      '</g>' +
      '<path d="M50 72 q-6 6 -2 11 q2 -5 6 -7z" fill="#fffaf0"/>' +
      '<path d="M70 72 q6 6 2 11 q-2 -5 -6 -7z" fill="#fffaf0"/>' +
      '<g class="trunk"><path d="M60 58 C60 80 62 88 53 93" fill="none" stroke="#a9bddb" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M57 70 q3 1 6 0 M57 78 q3 1 6 0" stroke="#8fa6cb" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>' +
      '<g class="xmas-hat">' +
        '<path d="M38 25 C41 8 66 2 88 16 C82 20 77 22 72 25 C61 19 49 20 38 25 Z" fill="#d92626"/>' +
        '<path d="M45 22 C49 12 64 8 79 15" fill="none" stroke="#ff5c5c" stroke-width="2.2" stroke-linecap="round" opacity=".65"/>' +
        '<rect x="35" y="21" width="50" height="9" rx="4.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>' +
        '<circle cx="90" cy="17" r="5.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>' +
      '</g>' +
      '</g></svg>';

    const root = document.createElement('div');
    root.className = 'ebot air';
    root.setAttribute('role', 'button');
    root.setAttribute('aria-label', 'Open Sri Lanka chat with Ayu the elephant');
    root.tabIndex = 0;
    root.innerHTML =
      '<div class="ebot-bubble"></div>' +
      '<div class="ebot-stars"><span>★</span><span>★</span><span>★</span></div>' +
      '<div class="ebot-sprite is-fall">' + SVG + '</div>' +
      '<div class="ebot-shadow"></div>';

    const panel = document.createElement('section');
    panel.className = 'ebot-panel';
    panel.setAttribute('aria-label', 'Sri Lanka chat');
    panel.innerHTML =
      '<header class="ebot-head">' +
        '<div class="ebot-avatar">🐘</div>' +
        '<div class="ebot-title"><strong>' + (KB.name || 'Ayu') + ' the Elephant</strong><small>Your Sri Lanka guide</small></div>' +
        '<button class="ebot-close" type="button" aria-label="Close chat">✕</button>' +
      '</header>' +
      '<div class="ebot-msgs" aria-live="polite"></div>' +
      '<div class="ebot-chips"></div>' +
      '<form class="ebot-form" autocomplete="off">' +
        '<input type="text" placeholder="Ask about Sri Lanka…" aria-label="Your message" maxlength="200">' +
        '<button type="submit" aria-label="Send">➤</button>' +
      '</form>';

    const appContainer = document.querySelector('.app') || document.body;
    appContainer.appendChild(root);
    appContainer.appendChild(panel);

    const sprite = root.querySelector('.ebot-sprite');
    const bubble = root.querySelector('.ebot-bubble');
    const msgs = panel.querySelector('.ebot-msgs');
    const chips = panel.querySelector('.ebot-chips');
    const form = panel.querySelector('.ebot-form');
    const input = form.querySelector('input');

    let W = root.offsetWidth || 90;
    let H = root.offsetHeight || 110;
    let bx = 0, by = 0, bw = window.innerWidth, bh = window.innerHeight;

    function updateBounds() {
      const screenEl = document.querySelector('.screen') || document.querySelector('.app');
      if (screenEl) {
        const r = screenEl.getBoundingClientRect();
        bx = r.left;
        by = r.top;
        bw = r.width;
        bh = screenEl.clientHeight;
      } else {
        bx = 0;
        by = 0;
        bw = window.innerWidth;
        bh = window.innerHeight;
      }
      if (root.offsetWidth) W = root.offsetWidth;
      if (root.offsetHeight) H = root.offsetHeight;
    }
    updateBounds();

    let x = bx + bw - W - 24;
    let y = by + 180;
    let vx = 0, vy = 0;
    let phys = 'air';
    let swing = 0, swingVel = 0;
    let lastX = x, lastY = y, smoothVX = 0, smoothVY = 0;
    let visTimer = null, bubbleTimer = null, talkTimer = null;
    let landedOnce = false;
    let last = performance.now();
    let animId = null;

    const floorY = () => {
      const screenEl = document.querySelector('.screen');
      const screenBottom = screenEl ? screenEl.getBoundingClientRect().top + screenEl.clientHeight : by + bh;
      return screenBottom - H - 90 - BOTTOM_OFFSET;
    };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const setVis = (name) => {
      sprite.className = 'ebot-sprite is-' + name;
      root.classList.toggle('landed', name === 'land');
    };
    const clearVisTimer = () => { if (visTimer) { clearTimeout(visTimer); visTimer = null; } };

    const showBubble = (text, ms) => {
      bubble.textContent = text;
      bubble.classList.add('show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => { bubble.classList.remove('show'); }, ms || 4000);
    };
    const hideBubble = () => { clearTimeout(bubbleTimer); bubble.classList.remove('show'); };

    const land = () => {
      clearVisTimer();
      setVis('land');
      visTimer = setTimeout(() => {
        setVis('getup');
        visTimer = setTimeout(() => {
          visTimer = null;
          setVis('idle');
          if (!landedOnce) {
            landedOnce = true;
            showBubble('Ayubowan! 🙏 Tap me to chat, or pick me up!', 5000);
          }
        }, 520);
      }, 1250);
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.667, 2.5);
      last = now;
      updateBounds();

      if (phys === 'drag') {
        const rvx = (x - lastX) / dt, rvy = (y - lastY) / dt;
        smoothVX = smoothVX * 0.6 + rvx * 0.4;
        smoothVY = smoothVY * 0.6 + rvy * 0.4;
      } else if (phys === 'air') {
        vy += GRAVITY * dt;
        x += vx * dt;
        y += vy * dt;
        if (x < bx) { x = bx; vx = -vx * 0.5; }
        if (x > bx + bw - W) { x = bx + bw - W; vx = -vx * 0.5; }
        const fl = floorY();
        if (y >= fl) {
          y = fl;
          if (vy > 7) {
            const impact = vy;
            vy = -vy * 0.32;
            vx *= 0.7;
            if (impact > 8 && !visTimer) land();
          } else {
            vy = 0;
            phys = 'ground';
            root.classList.remove('air');
            if (!visTimer) setVis('idle');
          }
        }
      } else if (phys === 'ground') {
        x += vx * dt;
        vx *= Math.pow(0.82, dt);
        if (Math.abs(vx) < 0.1) vx = 0;
        x = clamp(x, bx, bx + bw - W);
        y = floorY();
      }

      const target = phys === 'drag' ? clamp(smoothVX * 1.8, -40, 40) : 0;
      swingVel = swingVel * 0.84 + (target - swing) * 0.12;
      swing += swingVel * dt;
      if (phys !== 'drag' && Math.abs(swing) < 0.05 && Math.abs(swingVel) < 0.05) swing = 0;
      sprite.style.setProperty('--swing', swing.toFixed(2) + 'deg');

      lastX = x; lastY = y;
      root.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      animId = requestAnimationFrame(frame);
    };

    let pressing = false, dragging = false, startX = 0, startY = 0, pid = null;

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button > 0) return;
      pressing = true; dragging = false;
      startX = e.clientX; startY = e.clientY; pid = e.pointerId;
      try { root.setPointerCapture(pid); } catch (err) {}
    };

    const onPointerMove = (e) => {
      if (!pressing) return;
      if (!dragging) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_THRESHOLD) return;
        dragging = true;
        phys = 'drag';
        clearVisTimer();
        setVis('drag');
        root.classList.add('dragging', 'air');
        hideBubble();
        closePanel();
        smoothVX = smoothVY = 0;
      }
      x = clamp(e.clientX - W / 2, bx, bx + bw - W);
      y = clamp(e.clientY - 14, by, by + bh - H - BOTTOM_OFFSET);
    };

    const endPress = (e) => {
      if (!pressing) return;
      pressing = false;
      try { root.releasePointerCapture(pid); } catch (err) {}
      root.classList.remove('dragging');
      if (dragging) {
        dragging = false;
        vx = clamp(smoothVX, -30, 30);
        vy = clamp(smoothVY, -30, 30);
        phys = 'air';
        setVis('fall');
      } else if (e && e.type === 'pointerup') {
        togglePanel();
      }
    };

    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', endPress);
    root.addEventListener('pointercancel', endPress);

    let isOpen = false, greeted = false;

    const placePanel = () => {
      updateBounds();
      panel.style.width = Math.min(340, bw - 32) + 'px';
      const pw = panel.offsetWidth, ph = panel.offsetHeight;
      let left = clamp(x + W - pw, bx + 16, bx + bw - pw - 16);
      let top = (y > by + bh / 2) ? y - ph - 8 : y + H + 8;
      top = clamp(top, by + 16, by + bh - ph - 16);
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
    };

    const openPanel = () => {
      if (isOpen) return;
      isOpen = true;
      hideBubble();
      placePanel();
      panel.classList.add('open');
      if (!greeted) {
        greeted = true;
        addMsg(KB.welcome, 'bot', true);
        setChips(KB.startChips);
      }
      setTimeout(() => { input.focus({ preventScroll: true }); }, 220);
    };

    const closePanel = () => {
      if (!isOpen) return;
      isOpen = false;
      panel.classList.remove('open');
      input.blur();
    };

    const togglePanel = () => { isOpen ? closePanel() : openPanel(); };

    panel.querySelector('.ebot-close').addEventListener('click', closePanel);

    const addMsg = (content, who, isHtml) => {
      const el = document.createElement('div');
      el.className = 'ebot-msg ' + who;
      if (isHtml) el.innerHTML = content; else el.textContent = content;
      msgs.appendChild(el);
      msgs.scrollTop = msgs.scrollHeight;
      return el;
    };

    const setChips = (list) => {
      chips.innerHTML = '';
      (list || []).forEach((label) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.addEventListener('click', () => send(label));
        chips.appendChild(b);
      });
      chips.style.display = (list && list.length) ? 'flex' : 'none';
    };

    const findTopic = (text) => {
      const q = ' ' + text.toLowerCase().replace(/[^a-z0-9'\s-]/g, ' ').replace(/\s+/g, ' ') + ' ';
      let best = null, bestScore = 0;
      (KB.topics || []).forEach((t) => {
        let score = 0;
        (t.keys || []).forEach((k) => {
          if (q.indexOf(k) !== -1) score += k.length;
        });
        if (score > bestScore) { bestScore = score; best = t; }
      });
      return best;
    };

    const toBackendHistory = () =>
      chatHistory
        .filter((m) => typeof m.content === 'string' && m.content.trim().length > 0)
        .slice(-8)
        .map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content.trim(),
        }));

    const callBackendChat = async (text, historyPayload) => {
      if (!backendUrl) {
        throw new Error('No backend URL configured');
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(`${backendUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: historyPayload,
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        const replyText = (data && data.reply ? String(data.reply) : '').trim();
        if (!replyText) {
          throw new Error('Empty reply from /api/chat');
        }
        return replyText;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    const callDirectGemini = async (historyPayload) => {
      if (!geminiClient) {
        throw new Error('Missing VITE_GEMINI_API_KEY');
      }
      const contents = historyPayload.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const response = await geminiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: {
          systemInstruction: AYU_SYSTEM_PROMPT,
        },
      });
      const replyText = (response && response.text ? String(response.text) : '').trim();
      if (!replyText) {
        throw new Error('Empty reply from Gemini');
      }
      return replyText;
    };

    let busy = false;
    const send = async (text) => {
      text = (text || '').trim();
      if (!text || busy) return;
      busy = true;
      addMsg(text, 'user', false);
      chatHistory.push({ role: 'user', content: text });
      input.value = '';
      setChips([]);

      const typing = addMsg('<span class="ebot-typing"><i></i><i></i><i></i></span>', 'bot', true);
      const historyPayload = toBackendHistory();

      const applyFallback = () => {
        const topic = findTopic(text);
        const fallbackHtml = topic ? topic.answer : KB.fallback;
        const plainFallback = fallbackHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        addMsg(fallbackHtml, 'bot', true);
        if (plainFallback) {
          chatHistory.push({ role: 'assistant', content: plainFallback });
        }
        setChips(topic ? topic.chips : KB.fallbackChips);
      };

      try {
        let replyText = '';
        if (isLocalHost || API_BASE_URL) {
          try {
            replyText = await callBackendChat(text, historyPayload);
          } catch (backendErr) {
            if (geminiClient) {
              replyText = await callDirectGemini(historyPayload);
            } else {
              throw backendErr;
            }
          }
        } else if (geminiClient) {
          replyText = await callDirectGemini(historyPayload);
        } else {
          throw new Error('No AI source available');
        }

        typing.remove();
        addMsg(replyText, 'bot', false);
        chatHistory.push({ role: 'assistant', content: replyText });
        setChips([]);
      } catch (err) {
        typing.remove();
        applyFallback();
      } finally {
        busy = false;
        root.classList.add('talk');
        clearTimeout(talkTimer);
        talkTimer = setTimeout(() => { root.classList.remove('talk'); }, 520);
      }
    };

    form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });

    setVis('fall');
    animId = requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });

    return () => {
      if (animId) cancelAnimationFrame(animId);
      clearTimeout(visTimer);
      clearTimeout(bubbleTimer);
      clearTimeout(talkTimer);
      root.remove();
      panel.remove();
    };
  }, []);

  return null;
}