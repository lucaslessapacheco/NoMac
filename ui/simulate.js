// O que chega de fora para o app: notificação, link, localização, Face ID, pouca memória. E as falhas, com a linha do código.
const $ = (id) => document.getElementById(id);
const SCALE = [82, 88, 94, 100, 112, 124, 135, 165, 194, 235, 276, 312];      // corpo do texto do iOS: 14 a 53 pontos, com 17 no padrão
export function createSimulator({ api, tr, el, attempt, state, openFile, showPanel, askAssistant }) {
  const box = $('simular'), keep = {}; let saving, letters = [], hand = null, places = [], camera = null, crashes = [], open = null, seen = null, version = 0;
  const say = (text, bad) => { const p = $('sim-estado'); p.textContent = text; p.className = bad ? 'erro' : ''; };
  const act = (fn, ok) => async (e) => { e?.preventDefault(); try { await fn(e); say(ok ? tr(ok) : ''); } catch (x) { say(tr(x.message), true); } };
  const field = (id, label, more = {}) => { const l = el('label', '', tr(label)), i = Object.assign(el(more.rows ? 'textarea' : 'input'), { id: `sim-${id}`, spellcheck: false, value: keep[id] ?? '', ...more }); i.oninput = () => { keep[id] = i.value; clearTimeout(saving); saving = setTimeout(() => api('sim/fields', keep).catch(() => {}), 400); }; l.append(i); return l; };
  const part = (title, ...items) => { const f = el('form'); f.append(el('h3', '', tr(title)), ...items); return f; };
  const button = (text, main) => { const b = el('button', main ? 'primario' : '', tr(text)); return b; };
  const v = (id) => $(`sim-${id}`).value;
  function place(p, m) { for (const b of box.querySelectorAll('[data-lugar]')) b.classList.toggle('atual', !!p && !m && b.dataset.lugar === String(p.map((n) => n.toFixed(4)))); }
  const go = (lat, lon, move) => act(async () => { const r = await api('sim/location', { lat, lon, move }); if (r.place && !move) { $('sim-lat').value = r.place[0]; $('sim-lon').value = r.place[1]; } place(r.place, r.move); }, lat === null ? 'Sem localização simulada' : move ? 'Em movimento a partir deste ponto' : 'Localização mudada');
  function build() {
    const push = part('Notificação', field('titulo', 'Título', { maxLength: 200 }), field('texto', 'Texto', { maxLength: 1000 }));
    const more = el('details'), pair = el('div'); more.append(el('summary', '', tr('Mais opções')), field('numero', 'Número no ícone', { inputMode: 'numeric' }), field('dados', 'Dados extras (JSON)', { rows: 3, placeholder: '{"produto": 10}' }));
    const home = el('label', 'marca'), c = el('input'); c.type = 'checkbox'; c.id = 'sim-casa'; home.append(c, ` ${tr('Ir para o início antes')}`); pair.className = 'pe'; pair.append(home, button('Enviar', true)); push.append(more, pair);
    push.onsubmit = act(() => api('sim/push', { title: v('titulo'), body: v('texto'), badge: v('numero'), data: v('dados'), home: $('sim-casa').checked }), 'Notificação enviada');
    const link = part('Abrir um link'), row = el('div', 'pe'); link.append(field('link', 'Endereço', { placeholder: 'meuapp://produto/10' })); row.append(el('span'), button('Abrir link', true)); link.append(row);
    link.onsubmit = act(() => api('sim/link', { url: v('link') }), 'Link aberto');
    const loc = part('Localização'), chips = el('div', 'fichas'), pos = el('div', 'dupla'), moves = el('div', 'pe');
    for (const [name, lat, lon] of places) { const b = button(tr(name)); b.type = 'button'; b.dataset.lugar = String([lat, lon].map((n) => n.toFixed(4))); b.onclick = go(lat, lon); chips.append(b); }
    pos.append(field('lat', 'Latitude', { inputMode: 'decimal' }), field('lon', 'Longitude', { inputMode: 'decimal' }));
    for (const [t, fn] of [['Andar', () => go(v('lat'), v('lon'), 'andar')()], ['Dirigir', () => go(v('lat'), v('lon'), 'dirigir')()], ['Tirar', () => go(null)()]]) { const b = button(t); b.type = 'button'; b.onclick = fn; moves.append(b); }
    const gpx = Object.assign(el('input'), { type: 'file', accept: '.gpx' }), follow = button('Seguir GPX'); follow.type = 'button'; follow.onclick = () => gpx.click();
    gpx.onchange = act(async () => { const text = await gpx.files[0].text(); gpx.value = ''; const r = await api('sim/route', { gpx: text }); place(r.place, r.move); }, 'Seguindo o trajeto');
    moves.append(follow, button('Ir', true)); loc.append(chips, pos, moves); loc.onsubmit = (e) => go(v('lat'), v('lon'))(e);
    const cam = part('Câmera'), what = el('p', 'fraco', camera ?? tr('Paisagem de exemplo')), shots = el('div', 'pe'), use = button('Escolher foto ou vídeo', true), back = button('Tirar'); use.type = back.type = 'button';
    const swap = (reset) => async () => { use.disabled = true; if (!reset) say(tr('Preparando a câmera…')); try { const r = await api('camera', { reset }); if (!('name' in r)) return say(''); camera = r.name; what.textContent = camera ?? tr('Paisagem de exemplo'); say(tr('Pronto. Abra a câmera de novo no app.')); } catch (e) { say(tr(e.message), true); } finally { use.disabled = false; } };
    use.onclick = swap(false); back.onclick = swap(true); shots.append(back, use); cam.append(what, shots);
    const now = { rede: 'normal', letra: 'L', ...state().ajuste }, set = (patch, ok) => act(() => api('sim/adjust', patch), ok)();
    const pickOne = (id, label, items, on) => { const l = el('label', '', tr(label)), s = el('select'); s.id = `sim-${id}`; for (const [k, t] of items) s.append(new Option(tr(t), k, false, k === now[id])); s.onchange = () => on(s.value); l.append(s); return l; };
    const net = part('Internet'); net.append(pickOne('rede', 'Como está a internet do iPhone', [['normal', 'Normal'], ['lenta', 'Lenta, como 3G'], ['pessima', 'Muito ruim'], ['sem', 'Sem internet']], (rede) => set({ rede }, rede === 'normal' ? 'Internet normal' : 'Internet do iPhone mudada')), el('p', 'fraco', tr('Vale só para o iPhone. O que o app busca no seu próprio PC (localhost) não muda.')));
    const read = part('Letra e acessibilidade'), size = (n) => `${n > 100 ? '+' : ''}${n - 100}%`;
    read.append(pickOne('letra', 'Tamanho da letra', letters.map((id, i) => [id, i === 3 ? 'Padrão do iPhone' : i > 6 ? tr('Acessibilidade {0}', size(SCALE[i])) : size(SCALE[i])]), (letra) => set({ letra }, 'Letra mudada')));
    for (const [k, t] of [['negrito', 'Texto em negrito'], ['contraste', 'Aumentar contraste'], ['movimento', 'Reduzir movimento']]) { const l = el('label', 'marca'), c = el('input'); c.type = 'checkbox'; c.checked = !!now[k]; c.onchange = () => set({ [k]: c.checked }, 'Ajuste mudado'); l.append(c, ` ${tr(t)}`); read.append(l); }
    // O celularzinho acompanha: arraste nele, ou use os controles.
    const move = part('Movimento'), pose = { frente: hand?.[0] ?? 0, girar: hand?.[1] ?? 0, lado: hand?.[2] ?? 0 }, stage = el('div', 'mao'), mini = el('div', 'aparelhinho'), bars = {}; let sent = 0, late = 0;
    const sendPose = () => { clearTimeout(late); const wait = 33 - (Date.now() - sent); if (wait > 0) { late = setTimeout(sendPose, wait); return; } sent = Date.now(); hand = [pose.frente, pose.girar, pose.lado]; act(() => api('sim/hold', pose))(); };
    const hold = (p, quiet) => { for (const [k, g] of Object.entries(p)) pose[k] = Math.round(((g + 180) % 360 + 360) % 360 - 180); for (const [k, i] of Object.entries(bars)) { i.value = pose[k]; i.nextSibling.textContent = `${pose[k]}°`; } mini.style.transform = `rotateX(${pose.frente}deg) rotateY(${pose.girar}deg) rotateZ(${pose.lado}deg)`; if (!quiet) sendPose(); };
    mini.append(el('i')); stage.append(mini); stage.title = tr('Arraste para inclinar e girar'); stage.onpointerdown = (e) => { stage.setPointerCapture(e.pointerId); const { clientX: x, clientY: y } = e, { frente, girar } = pose; stage.onpointermove = (m) => hold({ frente: frente - (m.clientY - y), girar: girar + (m.clientX - x) }); stage.onpointerup = stage.onpointercancel = () => { stage.onpointermove = null; }; };
    move.append(stage);
    for (const [k, t] of [['frente', 'Frente e trás'], ['girar', 'Girar'], ['lado', 'Lados']]) { const l = el('label', 'grau'), i = Object.assign(el('input'), { type: 'range', min: -180, max: 180, id: `sim-${k}` }); i.oninput = () => hold({ [k]: +i.value }); bars[k] = i; l.append(el('span', '', tr(t)), i, el('output')); move.append(l); }
    const poses = el('div', 'fichas'); for (const [t, frente, girar, lado] of [['Em pé', 0, 0, 0], ['Na mão', 45, 0, 0], ['Na mesa', 90, 0, 0], ['Virado para baixo', 90, 180, 0], ['Deitado', 0, 0, -90]]) { const b = button(t); b.type = 'button'; b.onclick = () => hold({ frente, girar, lado }); poses.append(b); }
    const shake = button('Agitar'); shake.type = 'button'; shake.onclick = act(async () => { await api('sim/action', { what: 'agitar' }); mini.classList.remove('sacode'); void mini.offsetWidth; mini.classList.add('sacode'); }, 'Aparelho agitado'); poses.append(shake); move.append(poses, el('p', 'fraco', tr('Giroscópio, acelerômetro e magnetômetro do app acompanham.'))); hold({}, true);
    const other = part('Outros'), acts = el('div', 'fichas');
    for (const [t, what, ok] of [['Rosto reconhecido', 'rosto', 'Face ID: rosto reconhecido'], ['Rosto errado', 'rosto-errado', 'Face ID: rosto não reconhecido'], ['Avisar pouca memória', 'memoria', 'Aviso de pouca memória enviado']]) { const b = button(t); b.type = 'button'; b.onclick = act(() => api('sim/action', { what }), ok); acts.append(b); }
    other.append(acts, el('p', 'fraco', tr('Dois dedos na tela: segure Alt e arraste, ou use Ctrl com a roda do mouse.'))); const p = el('p'); p.id = 'sim-estado'; p.setAttribute('role', 'status'); box.replaceChildren(net, read, push, link, loc, move, cam, other, p);
  }
  $('abrir-simular').onclick = attempt(async () => {
    const r = await api('sim'); Object.assign(keep, { ...r.fields, ...keep }); places = r.places; letters = r.letters; hand = r.posicao; camera = r.camera; build(); place(r.place, r.move); box.showPopover();
    const a = $('palco').getBoundingClientRect(), b = box.getBoundingClientRect(); box.style.left = `${Math.max(8, a.left - b.width - 8)}px`; box.style.top = `${Math.max(8, Math.min(a.top, innerHeight - b.height - 12))}px`; $('sim-titulo').focus();
  });

  /* ---------- Falhas ---------- */
  async function load() { const mine = version += 1, r = await api('sim'); if (mine !== version) return; crashes = r.crashes; draw(); }
  const detail = (c) => attempt(async () => { if (open?.arquivo === c.arquivo) { open = null; return draw(); } open = await api('sim/crash', { file: c.arquivo }); draw(); });
  const reason = (c) => c.texto.match(/reason: '([\s\S]+)'/)?.[1] ?? c.texto;
  function draw() {
    const panel = $('falhas'); if (!crashes.length) return panel.replaceChildren(el('p', 'nada', tr('Nenhuma falha. Se o app fechar sozinho, o motivo e a linha aparecem aqui.')));
    const top = el('div', 'pub-topo'), clear = el('button', '', tr('Limpar')); clear.onclick = attempt(async () => { await api('sim/crash/clear', {}); crashes = []; open = null; draw(); }); top.append(el('b', '', crashes.length === 1 ? tr('1 falha') : tr('{0} falhas', crashes.length)), clear);
    panel.replaceChildren(top, ...crashes.map((c) => {
      const r = el('div', 'falha'), b = el('button', 'falha-topo'); b.append(el('i', '', open?.arquivo === c.arquivo ? '▾' : '▸'), el('b', '', c.app), el('span', '', reason(c) || tr(c.motivo)), el('small', '', new Date(c.quando.replace(' ', 'T')).toLocaleString(document.documentElement.lang, { dateStyle: 'short', timeStyle: 'short' })));
      b.onclick = detail(c); r.append(b); if (open?.arquivo !== c.arquivo) return r;
      const inner = el('div', 'falha-dentro'), mine = open.quadros.filter((q) => q.arquivo); inner.append(el('p', '', reason(c) ? `${tr(c.motivo)}. ${reason(c)}` : tr(c.motivo)));
      if (mine.length) { const fix = el('button', '', tr('Pedir correção')); fix.onclick = attempt(() => askAssistant(`${tr('O app fechou sozinho. Encontre a causa e corrija.')}\n\n${reason(c) || tr(c.motivo)}\n${mine.slice(0, 8).map((q) => `${q.arquivo}:${q.linha} ${q.nome}`).join('\n')}`)); inner.append(fix); }
      const ol = el('ol'); let skipped = 0; const gap = () => { if (skipped) ol.append(el('li', 'pulo', tr('{0} passos do sistema', skipped))); skipped = 0; };
      for (const [i, q] of open.quadros.entries()) { if (!q.arquivo && (i > 1 || mine.length)) { skipped += 1; continue; } gap(); const li = el('li'), go = el('button', '', q.nome); if (q.arquivo) { go.append(el('small', '', `${q.arquivo.split('/').pop()}:${q.linha}`)); go.onclick = attempt(() => openFile(q.arquivo, q.linha, 1)); } else { go.disabled = true; go.append(el('small', '', q.de)); } li.append(go); ol.append(li); }
      gap(); inner.append(ol); if (!mine.length) inner.append(el('p', 'fraco', tr('Sem a linha do código: o app já foi compilado de novo, ou a falha foi fora dele.'))); r.append(inner); return r;
    }));
  }
  document.querySelector('[data-painel=falhas]').addEventListener('click', attempt(load));
  return { draw, update() { $('abrir-simular').classList.toggle('mudado', !!state().ajuste); const f = state().falha ?? null; if (f === seen) return; seen = f; $('n-falhas').textContent = f ? '●' : ''; if (f) attempt(async () => { await load(); if (state().dep?.status !== 'parado') { const c = crashes.find((x) => x.arquivo === f); if (c && open?.arquivo !== f) await detail(c)(); showPanel('falhas'); } })(); } };
}
