// Imagens da App Store: as telas do app, os textos da IA e o desenho final no tamanho que a Apple pede.
import { toBase64 } from './png.js';
const PHONE = [1320, 2868], PAD = [2064, 2752], LANGS = ['pt', 'en', 'es'], LIMIT = { name: 30, subtitle: 30, promo: 170, keywords: 100, description: 4000 };
const FIELD = { name: 'Nome', subtitle: 'Subtítulo', promo: 'Texto promocional', keywords: 'Palavras-chave', description: 'Descrição' };
const LOOK = { cima: 'Texto em cima', baixo: 'Texto embaixo', alterna: 'Alternado', inclina: 'Inclinado' };
export const PRESETS = [['Oceano', ['#1f4fd8', '#7b5cff']], ['Meia-noite', ['#0f172a', '#3b82f6']], ['Pôr do sol', ['#ea580c', '#ec4899']], ['Floresta', ['#065f46', '#10b981']], ['Grafite', ['#18181b', '#52525b']], ['Claro', ['#f1f5f9', '#dbeafe']]];
export const BGS = { radial: 'Radial', linear: 'Linear', solido: 'Sólido' };
export const FRAMES = { escuro: 'Escura', claro: 'Clara', nenhuma: 'Sem moldura' };
export const FONTS = { inter: ['Inter', 'Inter, "Segoe UI", sans-serif'], sistema: ['Sistema', '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'], serif: ['Serif', 'Georgia, "Times New Roman", serif'], mono: ['Mono', '"SFMono-Regular", Consolas, monospace'] };
export const INKS = { auto: 'Auto', branco: 'Branco', preto: 'Preto' };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), light = (h) => { const [r, g, b] = rgb(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const inkOn = (colors) => { const l = Math.max(...colors.map(light)), d = Math.min(...colors.map(light)); return 1.05 / (l + 0.05) >= (d + 0.05) / 0.055 ? '#ffffff' : '#101114'; };
export function wrap(measure, text, width) { const out = []; let now = ''; for (const w of text.split(' ')) { const next = now ? `${now} ${w}` : w; if (now && measure(next) > width) { out.push(now); now = w; } else now = next; } if (now) out.push(now); return out; }
export const sizeOf = (w, h) => { const [a, b] = Math.max(w, h) / Math.min(w, h) < 1.6 ? PAD : PHONE; return w > h ? [b, a] : [a, b]; };

// Desenha a imagem i de n. O fundo é um só, contínuo: passando as imagens na loja, uma continua na outra.
export function paint(c, { img, title, text, colors, look, bg = 'radial', frame = 'escuro', font = 'inter', ink = 'auto', art, i, n }) {
  const [W, H] = sizeOf(img.width, img.height), p = c.getContext('2d', { alpha: false }), [a, b] = colors, U = Math.min(W, H), wide = W > H; c.width = W; c.height = H;
  p.fillStyle = a; p.fillRect(0, 0, W, H); p.save(); p.translate(-i * W, 0);
  if (bg === 'radial') {
    for (let k = 0; k <= n; k++) { const x = k * W, y = k % 2 ? H * 0.2 : H * 0.78, r = U * 1.05, g = p.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, b); g.addColorStop(1, `${b}00`); p.fillStyle = g; p.fillRect(x - r, y - r, r * 2, r * 2); }
  } else if (bg === 'linear') {
    const g = p.createLinearGradient(0, 0, W * n, H); g.addColorStop(0, a); g.addColorStop(1, b); p.fillStyle = g; p.fillRect(0, 0, W * n, H);
  }
  if (art) p.drawImage(art, 0, 0, W * n, H);
  p.restore();
  const down = look === 'baixo' || (look === 'alterna' && i % 2 === 1), pad = U * 0.085, room = W - pad * 2; let size = U * (wide ? 0.085 : 0.118), lines;
  // a cor do texto sai do que ficou atrás dele, com o desenho junto
  const spot = document.createElement('canvas'), sp = (spot.width = spot.height = 12, spot.getContext('2d')); sp.drawImage(c, pad, down ? H * 0.76 : H * 0.05, room, H * 0.18, 0, 0, 12, 12); const px = sp.getImageData(0, 0, 12, 12).data, mean = [0, 1, 2].map((k) => { let t = 0; for (let j = k; j < px.length; j += 4) t += px[j]; return Math.round(t / 144); });
  p.fillStyle = ink === 'branco' ? '#ffffff' : ink === 'preto' ? '#101114' : inkOn([`#${mean.map((v) => v.toString(16).padStart(2, '0')).join('')}`]); p.textAlign = 'center'; p.textBaseline = 'alphabetic';
  const family = FONTS[font]?.[1] ?? FONTS.inter[1];
  const fontOf = (s, w) => { p.font = `${w} ${s}px ${family}`; p.letterSpacing = `${w > 600 ? -s * 0.03 : 0}px`; };
  for (;; size *= 0.94) { fontOf(size, 800); lines = wrap((t) => p.measureText(t).width, title, room); if ((lines.length <= (wide ? 1 : 2) && lines.every((l) => p.measureText(l).width <= room)) || size < U * 0.05) break; }
  const small = U * (wide ? 0.036 : 0.043); fontOf(small, 500); const more = text ? wrap((t) => p.measureText(t).width, text, room * 0.94) : [], tall = lines.length * size * 1.06 + (more.length ? small * 0.75 + more.length * small * 1.35 : 0);
  let y = down ? H - pad * 1.15 - tall : pad * (wide ? 0.9 : 1.75); const top = y;
  fontOf(size, 800); for (const l of lines) { y += size * 0.86; p.fillText(l, W / 2, y); y += size * 0.2; }
  if (more.length) { fontOf(small, 500); p.globalAlpha = 0.82; y += small * 0.75; for (const l of more) { y += small; p.fillText(l, W / 2, y); y += small * 0.35; } p.globalAlpha = 1; }
  // o aparelho: ocupa o que sobra e passa um pouco da borda, como nas lojas
  const gap = U * 0.075, free = down ? top - gap : H - (top + tall) - gap, ratio = img.height / img.width, edge = U * 0.016, w = Math.min(room * (look === 'inclina' ? 0.86 : 0.9), wide ? (free * 1.12) / ratio : W), h = w * ratio, x = (W - w) / 2;
  const py = down ? Math.min(top - gap - h, pad) : top + tall + gap, r = ratio > 1.9 || ratio < 0.53 ? Math.min(w, h) * 0.137 : Math.min(w, h) * 0.03;
  p.save(); if (look === 'inclina') { p.translate(W / 2, py + h / 2); p.rotate((i % 2 ? 1 : -1) * 0.075); p.translate(-W / 2, -(py + h / 2)); }
  p.shadowColor = '#00000059'; p.shadowBlur = U * 0.07; p.shadowOffsetY = U * 0.03;
  if (frame === 'nenhuma') {
    p.beginPath(); p.roundRect(x, py, w, h, r); p.fillStyle = '#000000'; p.fill(); p.shadowColor = 'transparent';
  } else {
    const lightFrame = frame === 'claro';
    p.fillStyle = lightFrame ? '#f2f3f5' : '#0b0c0d'; p.beginPath(); p.roundRect(x - edge, py - edge, w + edge * 2, h + edge * 2, r + edge); p.fill(); p.shadowColor = 'transparent';
    p.strokeStyle = lightFrame ? '#c7c9ce' : '#6b6e75'; p.lineWidth = U * 0.0022; p.stroke();
  }
  p.beginPath(); p.roundRect(x, py, w, h, r); p.clip(); p.imageSmoothingQuality = 'high'; p.drawImage(img, x, py, w, h); p.restore();
}

export function createListing({ api, tr, el, box, lang: appLang, helper, live, still, tap, project, accounts }) {
  const $ = (s) => box.querySelector(s); let shots = [], look = 'cima', bg = 'radial', frame = 'escuro', font = 'inter', ink = 'auto', zoom = -1, colors = ['#1f4fd8', '#7b5cff'], lang = 'pt', busy = null, said = null, owner = null, timer, serial = 0, art = null, svg = '', halt = false, drawn = null;
  let words = {}; const now = () => (words[lang] ??= { shots: {}, name: '', subtitle: '', promo: '', keywords: '', description: '' });
  const of = (s) => (now().shots[s.id] ??= { title: '', text: '' });
  // O rascunho fica com o NoMac: o endereço desta janela muda a cada abertura, e o que o navegador guarda não volta.
  let saving = null;
  const sendDraft = () => { if (!saving) return; const { dir } = saving; clearTimeout(saving.timer); saving = null; const texts = Object.fromEntries(Object.entries(words).map(([l, w]) => [l, Object.fromEntries(Object.keys(FIELD).map((k) => [k, w[k] ?? '']))])); return api('listing/draft', { dir, draft: { look, bg, frame, font, ink, colors, art: svg, drawn, texts } }).catch(() => {}); };
  const saveDraft = () => { if (!owner) return; clearTimeout(saving?.timer); saving = { dir: owner, timer: setTimeout(sendDraft, 400) }; };
  const loadDraft = async (dir) => {
    const d = (await api('listing/draft', { dir }).catch(() => null))?.draft; if (!d) return;
    if (d.look in LOOK) look = d.look; if (d.bg in BGS) bg = d.bg; if (d.frame in FRAMES) frame = d.frame; if (d.font in FONTS) font = d.font; if (d.ink in INKS) ink = d.ink; if (d.colors) colors = d.colors;
    for (const l of LANGS) if (d.texts?.[l]) words[l] = { shots: {}, ...d.texts[l] };
    drawn = d.drawn ?? null; svg = d.art ?? ''; art = await drawing();
  };
  const go = (fn) => async (e) => { e?.preventDefault?.(); if (busy) return; said = null; try { await fn(); } catch (x) { said = { text: x.message, bad: true }; } busy = null; draw(); };
  const read = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error('Não foi possível ler uma das telas.')); i.src = src; });
  const drawing = async () => (svg ? await read(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`).catch(() => null) : null);
  async function add(src) { if (shots.length >= 10) throw new Error('A App Store aceita até 10 imagens.'); shots.push({ id: ++serial, img: await read(src) }); }
  async function addFiles(list) {
    const valid = [...list].filter((f) => /^image\/(png|jpeg)$/.test(f.type));
    if (!valid.length) throw new Error('Envie apenas imagens PNG ou JPEG.');
    for (const f of valid) { const url = URL.createObjectURL(f); try { await add(url); } finally { URL.revokeObjectURL(url); } }
  }
  const small = ({ img }) => { const c = document.createElement('canvas'), k = Math.min(1, 900 / Math.max(img.width, img.height)); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.82).split(',')[1]; };
  const image = async (s, i) => { if (font === 'inter') await document.fonts.load('800 40px Inter').catch(() => {}); const c = document.createElement('canvas'), t = of(s); paint(c, { img: s.img, title: t.title || project(), text: t.text, colors, look, bg, frame, font, ink, art, i, n: shots.length }); return c; };
  const paintAll = () => { clearTimeout(timer); timer = setTimeout(async () => { const mine = [...shots]; for (const [i, s] of mine.entries()) { const c = await image(s, i), v = $(`[data-id="${s.id}"] canvas`); if (!v) continue; const k = 520 / Math.max(c.width, c.height); v.width = c.width * k; v.height = c.height * k; const p = v.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(c, 0, 0, v.width, v.height); } }, 60); };
  const closeZoom = () => { zoom = -1; $('.lupa').hidden = true; };
  const showZoom = async (i) => {
    if (!shots.length) return closeZoom();
    const target = Math.max(0, Math.min(shots.length - 1, i)); zoom = target;
    const c = await image(shots[target], target), out = $('.lupa canvas'); if (zoom !== target || !out) return;
    out.width = c.width; out.height = c.height; out.getContext('2d').drawImage(c, 0, 0);
    $('.lupa').hidden = false; $('.lupa-ant').disabled = target <= 0; $('.lupa-prox').disabled = target >= shots.length - 1;
    $('.lupa-pos').textContent = `${target + 1} / ${shots.length}`;
  };
  const button = (text, fn, title) => { const b = el('button', '', text); b.type = 'button'; b.onclick = fn; if (title) { b.title = tr(title); b.setAttribute('aria-label', tr(title)); } return b; };
  const move = (i, d) => () => { [shots[i], shots[i + d]] = [shots[i + d], shots[i]]; draw(); };
  function card(s, i) {
    const f = el('figure'), pic = el('canvas'), t = of(s), title = el('textarea', 'grande'), text = el('textarea'), bar = el('div', 'mexe'); f.dataset.id = s.id; pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', tr('Imagem {0}', i + 1)); pic.title = tr('Ampliar imagem'); pic.onclick = () => showZoom(i);
    for (const [n, k, ph] of [[title, 'title', 'Título'], [text, 'text', 'Complemento']]) { n.rows = 2; n.value = t[k]; n.placeholder = tr(ph); n.setAttribute('aria-label', tr(ph)); n.maxLength = k === 'title' ? 60 : 120; n.oninput = () => { t[k] = n.value.replace(/\s+/g, ' '); paintAll(); }; }
    const left = button('‹', move(i, -1), 'Mover para a esquerda'), right = button('›', move(i, 1), 'Mover para a direita'); left.disabled = !i; right.disabled = i === shots.length - 1;
    bar.append(left, right, button('×', () => { shots = shots.filter((x) => x !== s); draw(); }, 'Tirar esta tela')); f.append(pic, title, text, bar); return f;
  }
  function draw() {
    if (!shots.length && zoom >= 0) closeZoom();
    const h = helper(), t = now(); $('.telas').replaceChildren(...shots.map(card)); $('.vazio').hidden = !!shots.length; $('.telas').hidden = !shots.length;
    $('.agora').disabled = !!busy || !live(); $('.agora').title = live() ? '' : tr('Ligue o iPhone e abra o app primeiro.'); $('.fotos').disabled = !!busy;
    const blocked = !!busy || (!!h && !shots.length && !live()), ai = busy === 'ia';
    $('.auto').textContent = h ? tr('Gerar automaticamente') : tr('Entrar na IA'); $('.auto').disabled = blocked; $('.auto').title = blocked && !busy ? tr('Ligue o iPhone e abra o app primeiro.') : ''; $('.pedir').disabled = blocked || !h || !$('.nota').value.trim(); $('.auto').hidden = $('.pedir').hidden = ai; $('.parar').hidden = !ai;
    $('.privado').textContent = h ? tr('As fotos e o código das telas vão para a sua conta do {0}.', h.name) : tr('A IA usa a sua conta do Claude ou do Codex.');
    $('.linguas').replaceChildren(...LANGS.map((l) => { const b = button(l.toUpperCase(), () => { lang = l; draw(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', l === lang); b.disabled = !!busy; return b; }));
    $('.jeitos').replaceChildren(...Object.entries(LOOK).map(([k, name]) => { const b = button(tr(name), () => { look = k; saveDraft(); draw(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === look); return b; }));
    $('.paletas').replaceChildren(...PRESETS.map(([name, pair]) => { const b = button('', () => { colors = [...pair]; saveDraft(); draw(); }, name); b.style.background = `linear-gradient(135deg, ${pair[0]}, ${pair[1]})`; b.setAttribute('aria-pressed', colors[0].toLowerCase() === pair[0] && colors[1].toLowerCase() === pair[1]); return b; }));
    $('.fundos').replaceChildren(...Object.entries(BGS).map(([k, name]) => { const b = button(tr(name), () => { bg = k; saveDraft(); draw(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === bg); return b; }));
    $('.molduras').replaceChildren(...Object.entries(FRAMES).map(([k, name]) => { const b = button(tr(name), () => { frame = k; saveDraft(); draw(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === frame); return b; }));
    $('.fontes').replaceChildren(...Object.entries(FONTS).map(([k, [name]]) => { const b = button(tr(name), () => { font = k; saveDraft(); draw(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === font); return b; }));
    $('.tintas').replaceChildren(...Object.entries(INKS).map(([k, name]) => { const b = button(tr(name), () => { ink = k; saveDraft(); draw(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === ink); return b; }));
    box.querySelectorAll('.cores input').forEach((i, k) => { i.value = colors[k]; });
    $('.textos').replaceChildren(...Object.entries(FIELD).map(([k, name]) => {
      const l = el('label'), top = el('span'), n = el('small'), i = el(k === 'description' || k === 'promo' ? 'textarea' : 'input'), count = () => { n.textContent = `${i.value.length}/${LIMIT[k]}`; n.className = i.value.length > LIMIT[k] ? 'erro' : ''; };
      if (i.tagName === 'TEXTAREA') i.rows = k === 'promo' ? 2 : 7; i.value = t[k]; i.oninput = () => { t[k] = i.value; saveDraft(); count(); }; count(); top.append(el('b', '', tr(name)), n); l.append(top, i); return l;
    }));
    $('.salvar').disabled = !!busy || !shots.length; $('.salvar').textContent = busy === 'salvar' ? tr('Salvando…') : tr('Salvar imagens e textos');
    $('.diz').textContent = said ? tr(said.text) : ''; $('.diz').className = said?.bad ? 'diz erro' : 'diz'; paintAll();
  }
  $('.agora').onclick = go(async () => add(`data:image/png;base64,${await still()}`));
  $('.fotos').onclick = () => $('.arquivo').click();
  $('.arquivo').onchange = go(async () => { const list = [...$('.arquivo').files]; $('.arquivo').value = ''; await addFiles(list); });
  box.querySelectorAll('.cores input').forEach((i, k) => { i.oninput = () => { colors[k] = i.value; saveDraft(); paintAll(); }; });
  $('.inverter').onclick = () => { colors = [colors[1], colors[0]]; saveDraft(); draw(); };
  box.addEventListener('dragenter', (e) => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); box.classList.add('soltando'); } });
  box.addEventListener('dragover', (e) => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); box.classList.add('soltando'); } });
  box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('soltando'); });
  box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('soltando'); if (e.dataTransfer?.files?.length) go(() => addFiles(e.dataTransfer.files))(); });
  box.addEventListener('paste', (e) => {
    const imgs = [...(e.clipboardData?.items ?? [])].filter((i) => i.kind === 'file' && /^image\/(png|jpeg)$/.test(i.type)).map((i) => i.getAsFile()).filter(Boolean);
    if (imgs.length) { e.preventDefault(); go(() => addFiles(imgs))(); }
  });
  $('.lupa').onclick = (e) => { if (e.target === $('.lupa')) closeZoom(); };
  $('.lupa-fechar').onclick = closeZoom;
  $('.lupa-ant').onclick = () => showZoom(zoom - 1);
  $('.lupa-prox').onclick = () => showZoom(zoom + 1);
  box.addEventListener('keydown', (e) => {
    if (zoom < 0) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeZoom(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); showZoom(zoom - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); showZoom(zoom + 1); }
  });
  box.addEventListener('close', () => { closeZoom(); sendDraft(); });
  const tell = (text) => { said = { text }; draw(); }, sleep = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  // Quanto duas telas diferem, de 0 a 1, sem contar a barra de cima, onde o relógio muda sozinho.
  const tiny = ({ img }) => { const c = document.createElement('canvas'); c.width = 24; c.height = 48; const p = c.getContext('2d', { willReadFrequently: true }); p.drawImage(img, 0, img.height * 0.07, img.width, img.height * 0.93, 0, 0, 24, 48); return p.getImageData(0, 0, 24, 48).data; };
  const differ = (a, b) => { const x = tiny(a), y = tiny(b); let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 40) n++; return n / (x.length / 4); };
  const shoot = async () => ({ id: ++serial, img: await read(`data:image/png;base64,${await still()}`) });
  // O passeio: fotografa a tela, pergunta à IA onde tocar, toca e guarda o que for diferente. No máximo cinco telas.
  async function walk(who) {
    let here = await shoot(); shots.push(here); const seen = [here]; let same = 0;
    for (let i = 0; i < 6 && same < 2 && shots.length < 5 && !halt; i++) {
      tell('Conhecendo o app…'); const at = await api('listing/next', { who, shots: seen.map(small) }); if (at.done || halt || !live()) break;
      tap(at.x, at.y); await sleep(2200); here = await shoot(); if (shots.every((s) => differ(s, here) > 0.04)) { shots.push(here); same = 0; } else same++; seen.push(here); draw();
    }
  }
  const make = (asked) => { const h = helper(); if (!h) return accounts(); return go(async () => {
    busy = 'ia'; halt = false; draw(); if (!shots.length) { await walk(h.id); shots = shots.filter((s, i) => shots.slice(0, i).every((o) => differ(o, s) > 0.04)); } if (halt) { said = { text: 'Parado.' }; return; }
    tell('Escrevendo e desenhando…'); const mine = [...shots], l = lang, t = now(), wish = asked ? $('.nota').value : '', before = t.name && wish ? { shots: mine.map(of), look, colors, art: svg, ...Object.fromEntries(Object.keys(FIELD).map((k) => [k, t[k]])) } : null;
    const r = await api('listing/write', { who: h.id, lang: l, note: wish, before, shots: mine.map(small) }); if (halt) { said = { text: 'Parado.' }; return; }
    mine.forEach((s, i) => { words[l].shots[s.id] = r.shots[i]; }); for (const k of Object.keys(FIELD)) words[l][k] = r[k];
    // outro idioma usa o mesmo visual; só um pedido, ou o primeiro desenho da IA, muda
    if (!drawn || wish || l === drawn) { drawn = l; if (r.colors.length === 2) colors = r.colors; if (r.look) look = r.look; svg = r.art; art = await drawing(); }
    saveDraft(); said = { text: 'Pronto. Confira e mude o que quiser.' };
  })(); };
  $('.auto').onclick = () => make(false); $('.pedir').onclick = () => make(true); $('.nota').oninput = () => { $('.pedir').disabled = !!busy || !helper() || !$('.nota').value.trim() || (!shots.length && !live()); };
  $('.parar').onclick = () => { halt = true; tell('Parando…'); };
  $('.salvar').onclick = go(async () => {
    busy = 'salvar'; draw(); const d = new Date(), z = (n) => String(n).padStart(2, '0'), at = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}.${z(d.getSeconds())}`, t = now();
    for (const [i, s] of shots.entries()) await api('listing/image', { lang, at, i: i + 1, png: await toBase64(await image(s, i)) });
    await api('listing/text', { lang, at, text: Object.entries(FIELD).map(([k, name]) => `${tr(name)}\n${t[k]}`).join('\n\n') }); said = { text: 'Salvo em Imagens, na pasta NoMac.' };
  });
  $('.fechar').onclick = () => box.close();
  return { draw: () => { if (box.open && !busy && !box.contains(document.activeElement?.closest('textarea,input'))) draw(); }, async open(dir) { if (dir !== owner) { await sendDraft(); owner = dir; shots = []; words = {}; said = art = drawn = null; svg = ''; lang = appLang(); look = 'cima'; bg = 'radial'; frame = 'escuro'; font = 'inter'; ink = 'auto'; colors = ['#1f4fd8', '#7b5cff']; await loadDraft(dir); if (owner !== dir) return; } closeZoom(); if (!box.open) box.showModal(); draw(); } };
}
