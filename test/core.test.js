import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, utimes } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { start, capture, blockReader } from '../core/exec.js';
import { createIsim } from '../core/isim.js';
import { detectProject } from '../core/project.js';
import { diagnose } from '../core/doctor.js';
import { ARCHS, create, TECHS, template } from '../core/create.js';
import { address, share } from '../core/phone.js';
import { check, complete, contrast, THEMES } from '../ui/themes.js';
import { invent } from '../core/theme.js';
import { installItunes } from '../core/itunes.js';
import { setup } from '../core/setup.js';
import { feed, Tela } from '../core/screen.js';
import { Session } from '../core/session.js';
import { parseLive } from '../core/problems.js';
import * as files from '../core/files.js';
import * as xcode from '../core/xcode.js';
import { aliasesOf, relink } from '../core/imports.js';
import { createServer } from '../server.js';
import { createStore } from '../core/store.js';
import { Assist, argsFor, parse } from '../core/assist.js';
import { Ide, messageReader } from '../core/ide.js';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { block, blocks, bridge, findMetro } from '../core/metro.js';
import { metroPort, phones } from '../core/terminal.js';
import { Conta, trusted } from '../core/account.js';
import { link, review } from '../core/publish.js';
import * as cloud from '../core/cloud.js';
import { news, newer } from '../core/news.js';
import { Simular } from '../core/simulate.js';
import { check as layout } from '../core/layout.js';
import { table } from '../ui/strings.js';

async function folder(t, files) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'nomac-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const [n, c] of Object.entries(files)) c === null ? await mkdir(path.join(dir, n)) : await writeFile(path.join(dir, n), c);
  return dir;
}
// wsl.exe falso: responde conforme os argumentos e guarda as chamadas.
function fake(reply) {
  const calls = [];
  const run = (cmd, args, { onLine = () => {} } = {}) => {
    calls.push([cmd, ...args]);
    let end; const killed = new Promise((r) => { end = r; });
    const r = reply(args.join(' '));
    const done = r.hang ? killed : Promise.resolve().then(() => { (r.lines ?? []).forEach(onLine); return { code: r.code ?? 0 }; });
    return { done, kill: () => end({ code: -1 }) };
  };
  return { run, calls };
}
// Alguns temporizadores do programa não seguram o processo; sem isto, o Node 22 encerra no meio de um teste.
const awake = setInterval(() => {}, 1000); after(() => clearInterval(awake));
const WINDOWS = { skip: process.platform === 'linux' && 'only on Windows' };      // etapas do WSL e caminhos C:\
const project = { dir: 'C:\\apps\\Meu App', name: 'Meu App', container: 'Meu App.xcodeproj', runnable: true };

test('reconhece cada tipo de projeto', async (t) => {
  assert.equal((await detectProject(await folder(t, { 'package.json': '{"dependencies":{"expo":"~57","react-native":"0.88"}}', 'A.xcodeproj': null }))).kind, 'expo');
  assert.equal((await detectProject(await folder(t, { 'package.json': '{"dependencies":{"expo":"~58"}}' }))).runnable, true);
  assert.equal((await detectProject(await folder(t, { 'package.json': '{"dependencies":{"react-native":"0.88"}}' }))).kind, 'react-native');
  const fl = await detectProject(await folder(t, { 'pubspec.yaml': 'name: a\ndependencies:\n  flutter:\n    sdk: flutter\n', lib: null, ios: null }));
  assert.deepEqual([fl.kind, fl.runnable, fl.live], ['flutter', true, true]);
  await assert.rejects(detectProject(await folder(t, { 'pubspec.yaml': 'name: a\ndependencies:\n  http: any\n' })), /Não encontrei/);
  assert.equal((await detectProject(await folder(t, { 'A.xcodeproj': null, 'A.xcworkspace': null }))).container, 'A.xcworkspace');
  assert.equal((await detectProject(await folder(t, { 'Package.swift': '' }))).runnable, false);
  await assert.rejects(detectProject(await folder(t, {})), /Não encontrei/);
  await assert.rejects(detectProject(await folder(t, { 'package.json': '{' })), /JSON/);
  await assert.rejects(detectProject('relativo'), /caminho completo/);
});

test('ambiente sem WSL não fica pronto e explica o que falta', WINDOWS, async () => {
  const d = await diagnose(createIsim(fake(() => ({ code: 1, lines: ['não instalado'] })).run), { apple: async () => false });
  assert.equal(d.ready, false);
  assert.deepEqual(d.items.filter((i) => !i.ok).map((i) => i.id).filter((i) => !['ram', 'disk'].includes(i)), ['wsl', 'isim', 'tools', 'itunes']);
});

test('preparar sem WSL pede permissão e avisa que precisa reiniciar', WINDOWS, async () => {
  const f = fake(() => ({ code: 1 })), asked = [];
  const go = (ok) => setup(createIsim(f.run), { run: f.run, home: os.tmpdir(), elevate: async (...a) => { asked.push(a); return ok; } });
  assert.deepEqual(await go(true), { restart: true });
  assert.deepEqual(asked[0], ['wsl.exe', ['--install', '--no-distribution']]);
  await assert.rejects(go(false), /permissão/);
});

test('preparar usa o Linux que já tem o motor e só instala o que foi pedido', WINDOWS, async () => {
  const f = fake((a) => ({ lines: a.includes('-q') ? ['Ubuntu'] : ['ok'] })), steps = [];
  const r = await setup(createIsim(f.run), { run: f.run, home: os.tmpdir(), elevate: () => assert.fail(), react: true, flutter: false, onStep: (s) => steps.push(s.step) });
  assert.deepEqual([r, steps], [{ restart: false }, ['wsl', 'tools', 'react']]);
});

test('iTunes: entra por último, não repete o que já existe e a falta dele não trava o resto', WINDOWS, async () => {
  const f = fake((a) => ({ lines: a.includes('-q') ? ['Ubuntu'] : ['ok'] })), steps = [], engine = createIsim(f.run);
  const go = (ok) => setup(engine, { run: f.run, home: os.tmpdir(), elevate: () => assert.fail(), react: false, flutter: false, itunes: true, apple: async () => ok, onStep: (s) => steps.push(s.step) });
  assert.deepEqual(await go(true), { restart: false }); assert.deepEqual(steps, ['wsl', 'tools', 'itunes']);
  assert.deepEqual(await go(false), { restart: false, itunes: false });
  assert.equal((await diagnose(engine, { apple: async () => false, mem: () => 16e9, disk: async () => ({ bavail: 1e9, bsize: 100 }) })).ready, true);
  let has = false; const calls = [], live = async () => false;
  const run = (cmd, args) => { calls.push([cmd, ...args]); if (cmd === 'winget') has = true; return { done: Promise.resolve({ code: cmd === 'sc.exe' && !has ? 1060 : 0 }), kill() {} }; };
  assert.equal(await installItunes({ run, live, winget: async () => null }), false);
  assert.equal(await installItunes({ run, live, winget: async () => 'winget' }), true);
  assert.equal(await installItunes({ run, live, winget: () => assert.fail() }), true);
  let killed = false; const c = new AbortController();
  const slow = (cmd) => { if (cmd === 'sc.exe') return { done: Promise.resolve({ code: 1060 }), kill() {} }; let end; const done = new Promise((r) => { end = r; }); setTimeout(() => c.abort(), 5); return { done, kill() { killed = true; end({ code: -1 }); } }; };
  assert.deepEqual([await installItunes({ run: slow, live, winget: async () => 'winget', signal: c.signal }), killed], [false, true]);
  assert.deepEqual(calls.filter(([c]) => c === 'winget'), [['winget', 'install', '--id', 'Apple.iTunes', '-e', '--source', 'winget', '--disable-interactivity']]);
});

test('iPhone na rede: só passa quem leu o QR code', async () => {
  assert.equal(address({ 'vEthernet (WSL)': [{ family: 'IPv4', address: '172.1.1.1' }], Ethernet: [{ family: 'IPv4', address: '10.0.0.2' }], 'Wi-Fi': [{ family: 'IPv4', address: '10.0.0.3' }] }), '10.0.0.3');
  const metro = http.createServer((q, r) => r.end(q.url)); await new Promise((r) => { metro.listen(0, '127.0.0.1', r); });
  let phones = 0;
  const s = await share({ host: '127.0.0.1', port: 0, target: { host: '127.0.0.1', port: metro.address().port }, onPhone: () => { phones += 1; } });
  const url = s.url.replace('exp:', 'http:'), base = url.split('?')[0], get = (u) => fetch(u, { headers: { connection: 'close' } });
  assert.equal((await get(base + 'index.bundle')).status, 403);
  assert.equal((await get(url + 'x')).status, 403);
  assert.equal((await get(url)).status, 200);
  assert.equal(await (await get(base + 'index.bundle')).text(), '/index.bundle');
  assert.equal(phones, 1);
  s.close(); metro.closeAllConnections(); metro.close();
  await assert.rejects(get(url));
});

test('todo tema dá para ler, até um ruim vindo da IA', () => {
  const bad = check({ name: '<b>x', fundo: '#777777', lado: '#808080', tinta: '#7a7a7a', acao: '#787878', estilo: 'url(x)', palco: ['#777777', '#888888'], codigo: Array(5).fill('#777777') });
  assert.deepEqual([bad.name, bad.estilo], ['bx', 'aurora']);
  for (const spec of [...THEMES, bad]) {
    const t = complete(spec);
    for (const g of [t.fundo, t.lado, t.toque, t.sel]) assert.ok(contrast(t.tinta, g) >= (spec === bad ? 3.5 : 4.5), `${t.name} tinta ${g}`);
    for (const g of [t.fundo, t.lado]) for (const k of ['fraca', 'erro', 'alerta', 'bom']) assert.ok(contrast(t[k], g) >= (spec === bad ? 3.9 : 4.5), `${t.name} ${k}`);
    assert.ok(contrast(t.acaoTinta, t.acao) >= 4.5, `${t.name} botão`);
  }
  assert.throws(() => check({ fundo: 'red;}' }), /válido/);
});

test('tema da IA: lê o JSON da resposta e recusa outra coisa', async () => {
  const spec = { ...THEMES[1], name: 'Praia' }, say = (text) => ({ who: 'codex', text: 'praia', locate: async () => 'codex', run: (c, a, o) => { o.onLine(JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text } })); return { done: Promise.resolve({ code: 0 }), kill() {} }; } });
  assert.equal((await invent(say('Aqui: ' + JSON.stringify(spec)))).name, 'Praia');
  await assert.rejects(invent(say('não sei')), /válido/);
});

test('ambiente sem compilador não fica pronto', WINDOWS, async () => {
  const d = await diagnose(createIsim(fake((a) => a.includes('toolchain') ? { code: 1 } : { lines: ['ok'] }).run));
  assert.deepEqual(d.items.filter((i) => !i.ok).map((i) => i.id), ['tools']);
});

// aparelho falso: guarda o que recebe e termina quando a entrada fecha
function phone() {
  const made = [];
  const framed = (cmd, args, onBlock) => {
    let end; const done = new Promise((r) => { end = r; });
    const p = { args, sent: [], onBlock, done, send: (o) => p.sent.push(o), end: () => end({ code: 0 }), kill: () => end({ code: -1 }), crash: () => end({ code: 1 }) };
    made.push(p);
    return p;
  };
  return { framed, made };
}
const built = (a) => (a.includes('compile_app.py') ? { lines: ['isim build: done: /mnt/c/apps/Meu App/build/Meu App.app'] } : {});
const tick = () => new Promise((r) => setImmediate(r));

test('compila, liga o aparelho e depois só troca o app', async () => {
  const f = fake(built), ph = phone();
  const s = new Session(createIsim(f.run, ph.framed));
  await s.open(project);
  await s.launch({ device: 'iphone17' });
  const call = f.calls.find((c) => c.some((a) => String(a).endsWith('compile_app.py')));
  assert.deepEqual(call.slice(-2), ['-project', 'Meu App.xcodeproj']);
  assert.deepEqual(ph.made[0].args.slice(-2), ['iphone17', '/mnt/c/apps/Meu App/build/Meu App.app']);
  assert.equal(s.state.device, 'starting');
  ph.made[0].onBlock('F', Buffer.from('png'));
  assert.equal(s.state.device, 'on');
  await s.launch({ device: 'iphone17' });
  assert.equal(ph.made.length, 1);
  assert.deepEqual(ph.made[0].sent.map((m) => m.app), ['/mnt/c/apps/Meu App/build/Meu App.app']);
  await s.launch({ device: 'iphonese' });
  assert.equal(ph.made.length, 2);
  ph.made[1].crash(); await tick();
  assert.equal(s.state.device, 'off');
  assert.match(s.state.error, /fechou sozinho/);
});

test('liga só o iPhone, sem projeto, e troca de aparelho', async () => {
  const ph = phone(), s = new Session(createIsim(fake(built).run, ph.framed));
  await s.power('iphone17');
  assert.deepEqual(ph.made[0].args.slice(-3), ['agent.py', '--idioma=pt', 'iphone17']);
  ph.made[0].onBlock('F', Buffer.from('png'));
  assert.deepEqual([s.state.project, s.state.device], [null, 'on']);
  await s.power('iphone17');
  assert.equal(ph.made.length, 1);
  await s.power('iphonese');
  assert.equal(ph.made.length, 2);
  await s.stop();
  assert.deepEqual([s.state.device, s.state.error], ['off', null]);
});

test('Expo: compila pela cópia, liga a edição ao vivo uma vez e desliga junto com o aparelho', WINDOWS, async () => {
  const expo = { dir: 'C:\\apps\\Meu App', name: 'Meu App', kind: 'expo', runnable: true, live: true };
  let metro = 0, off = 0;
  const f = fake((a) => (a.includes('rn.sh rodar') ? { lines: ['done: /home/u/x/Meu.app'] } : {})), ph = phone();
  const run = (cmd, args, o) => {
    if (!args.includes('vivo')) return f.run(cmd, args, o);
    metro++;
    let end; const done = new Promise((r) => { end = r; });
    setImmediate(() => o.onLine('NOMAC-VIVO'));
    setTimeout(() => o.onLine('ERROR  SyntaxError: /mnt/c/apps/Meu App/App.js: Unexpected token (12:5)'), 5);
    return { done, kill: () => { off++; end({ code: -1 }); } };
  };
  const s = new Session(createIsim(run, ph.framed));
  await s.open(expo);
  await s.launch({ device: 'iphone17' });
  assert.deepEqual(f.calls[0].slice(-3), ['rodar', 'C:\\apps\\Meu App', 'janela']);
  assert.equal(ph.made[0].args.at(-1), '/home/u/x/Meu.app');
  await new Promise((r) => setTimeout(r, 30));
  assert.deepEqual(s.state.problems.map((p) => [p.file, p.line, p.column]), [['App.js', 12, 6]]);
  s.saved('App.js');
  assert.deepEqual(s.state.problems, []);
  ph.made[0].onBlock('F', Buffer.from('png'));
  await s.launch({ device: 'iphonese' });
  assert.deepEqual([metro, off, ph.made.length], [1, 0, 2]);
  await s.stop();
  assert.deepEqual([off, s.live, s.state.device], [1, null, 'off']);
  assert.equal(parseLive('iOS Bundled 120ms index.js (1 module)', expo.dir), 'ok');
});

test('hold mantém a entrada do processo aberta até o kill', async () => {
  const espera = ['-e', "process.stdin.resume(); process.stdin.on('end', () => process.exit(7)); setTimeout(() => process.exit(3), 400)"];
  assert.equal((await start(process.execPath, espera, { hold: true }).done).code, 3);
  assert.equal((await start(process.execPath, espera).done).code, 7);
  let o; createIsim((cmd, args, opts) => { o = opts; return { done: new Promise(() => {}), kill() {} }; }, phone().framed).live({ kind: 'expo', dir: 'C:\\a' }, { onLine() {} });
  assert.equal(o.hold, true);
});

test('Flutter: usa o próprio script e entende os recados do Dart', WINDOWS, async () => {
  const p = { dir: 'C:\\apps\\Meu App', name: 'Meu App', kind: 'flutter', runnable: true, live: true };
  const f = fake(() => ({ lines: ['done: /home/u/x/Runner.app'] }));
  const r = await createIsim(f.run, phone().framed).build(p, { onLine: () => {} }).done;
  assert.equal(r.app, '/home/u/x/Runner.app');
  assert.deepEqual(f.calls[0].slice(-4), ['flutter/flutter.sh', 'rodar', 'C:\\apps\\Meu App', 'janela']);
  assert.equal(parseLive('Reloaded 1 of 1054 libraries in 535ms (compile: 41 ms)', p.dir), 'ok');
  const e = parseLive("/mnt/c/apps/Meu App/lib/main.dart:12:5: error: Expected ';' after this.", p.dir);
  assert.deepEqual([e.file, e.line, e.column, e.message], ['lib/main.dart', 12, 5, "Expected ';' after this."]);
});

test('erro de compilação aponta arquivo e linha e não liga o aparelho', WINDOWS, async () => {
  const f = fake(() => ({ code: 1, lines: ['/mnt/c/apps/Meu App/Meu App/A.swift:12:28: error: cannot find x in scope'] })), ph = phone();
  const s = new Session(createIsim(f.run, ph.framed));
  await s.open(project);
  await s.launch({ device: 'iphone17' });
  assert.deepEqual(s.state.problems, [{ file: 'Meu App/A.swift', name: 'A.swift', line: 12, column: 28, kind: 'error', message: 'cannot find x in scope' }]);
  assert.match(s.state.error, /falhou/);
  assert.equal(ph.made.length, 0);
});

test('parar interrompe a compilação sem acusar erro', async () => {
  const s = new Session(createIsim(fake(() => ({ hang: true })).run, phone().framed));
  await s.open(project);
  const end = s.launch({ device: 'iphone17' });
  assert.throws(() => s.launch({ device: 'iphone17' }), /andamento/);
  await s.stop(); await end;
  assert.deepEqual([s.state.task, s.state.error, s.state.device], [null, null, 'off']);
});

test('testes: conta os que passaram e falharam', async () => {
  const f = fake(() => ({ code: 65, lines: ["Test Case '-[AppTests.AppTests testA]' passed (0.010 seconds).", "Test Case '-[AppTests.AppTests testB]' failed (0.020 seconds)."] }));
  const s = new Session(createIsim(f.run, phone().framed));
  await s.open(project);
  await s.test({ device: 'iphone17', scheme: 'App' });
  assert.deepEqual(s.state.tests.map((t) => [t.name, t.ok]), [['AppTests.testA', true], ['AppTests.testB', false]]);
  assert.match(s.state.error, /1 de 2/);
});

test('blocos do aparelho chegam inteiros mesmo picados', () => {
  const got = [], read = blockReader((k, d) => got.push([k, d.toString()]));
  const all = Buffer.concat([Buffer.from([70, 0, 0, 0, 3]), Buffer.from('abc'), Buffer.from([76, 0, 0, 0, 2]), Buffer.from('oi')]);
  for (const b of all) read(Buffer.from([b]));
  assert.deepEqual(got, [['F', 'abc'], ['L', 'oi']]);
});

test('arquivos: não sai do projeto nem apaga mudança de fora', WINDOWS, async (t) => {
  const dir = await folder(t, { 'A.swift': 'um' });
  await assert.rejects(files.read(dir, '../fora.txt'), /fora do projeto/);
  await assert.rejects(files.write(dir, 'C:/Windows/x.txt', 'x'), /fora do projeto/);
  const { version } = await files.read(dir, 'A.swift');
  const v2 = (await files.write(dir, 'A.swift', 'dois', version)).version;
  await utimes(path.join(dir, 'A.swift'), 1, 1);
  await assert.rejects(files.write(dir, 'A.swift', 'três', v2), /mudou fora/);
  await files.create(dir, 'Telas/InicioView.swift');
  assert.match((await files.read(dir, 'Telas/InicioView.swift')).text, /struct InicioView: View/);
  await assert.rejects(files.create(dir, 'A.swift'), /Já existe/);
});

test('servidor recusa quem não tem a chave ou vem de outro host', async (t) => {
  const engine = createIsim(fake(() => ({ code: 1 })).run);
  const { server, token } = createServer({ session: new Session(engine), engine, store: { recent: () => [] }, shell: {} });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const get = (headers, method = 'GET', p = '/api/init', body) => new Promise((res, rej) => {
    http.request({ port: server.address().port, host: '127.0.0.1', path: p, method, headers, agent: false }, (r) => { r.resume(); res(r.statusCode); }).on('error', rej).end(body);
  });
  assert.equal(await get({}), 403);
  assert.equal(await get({ 'x-token': token, host: 'site.exemplo' }), 403);
  assert.equal(await get({ 'x-token': token }), 200);
  assert.equal(await get({ 'x-token': token }, 'GET', '/..%2fpackage.json'), 404);
  assert.equal(await get({ 'x-token': token }, 'POST', '/api/run', '{"device":"--mal"}'), 400);
});

test('rascunho das imagens da loja e campos do Simular voltam depois de fechar o NoMac', async (t) => {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'nomac-')), file = path.join(folder, 'nomac.json'), engine = createIsim(fake(() => ({ code: 1 })).run); t.after(() => rm(folder, { recursive: true, force: true }));
  // cada abertura é outro servidor, em outra porta, com o mesmo arquivo
  const call = async (p, body) => { const { server, token } = createServer({ session: new Session(engine), engine, store: createStore(file), shell: {} }); await new Promise((r) => { server.listen(0, '127.0.0.1', r); }); try { const r = await fetch(`http://127.0.0.1:${server.address().port}/api/${p}`, { method: body ? 'POST' : 'GET', headers: { 'x-token': token }, body: body && JSON.stringify(body) }); return { status: r.status, ...await r.json() }; } finally { server.closeAllConnections(); server.close(); } };
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>';
  assert.equal((await call('listing/draft', { dir: 'C:/a' })).draft, null);
  await call('listing/draft', { dir: 'C:/a', draft: { look: 'baixo', bg: 'linear', frame: 'claro', colors: ['#112233', '#445566'], art: svg, drawn: 'en', texts: { en: { name: 'Coffee', extra: 'x' }, xx: { name: 'não' } } } });
  await call('listing/draft', { dir: 'C:/b', draft: { colors: ['red', '#445566'], art: '<svg><script>1</script></svg>', drawn: 'xx' } });
  const a = (await call('listing/draft', { dir: 'C:/a' })).draft, b = (await call('listing/draft', { dir: 'C:/b' })).draft;
  assert.deepEqual([a.look, a.bg, a.frame, a.colors, a.art, a.drawn, Object.keys(a.texts), a.texts.en.name, a.texts.en.extra], ['baixo', 'linear', 'claro', ['#112233', '#445566'], svg, 'en', ['en'], 'Coffee', undefined]);
  assert.deepEqual([b.colors, b.art, b.drawn, b.texts], [undefined, '', null, {}]);
  assert.equal((await call('listing/draft', {})).status, 400);
  await call('sim/fields', { titulo: 'Oi' }); assert.equal((await call('sim')).fields.titulo, 'Oi');
});

test('processo real: junta linhas e informa programa ausente', async () => {
  const ok = await capture(start, process.execPath, ['-e', 'process.stdout.write("a\\nb")']);
  assert.deepEqual([ok.code, ok.out], [0, 'a\nb']);
  assert.equal((await capture(start, 'programa-que-nao-existe', [])).code, -1);
});

test('assistente: responde, lista o que mudou, desfaz e não passa por cima de mudança posterior', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'nomac-ia-')); t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(path.join(dir, 'App.js'), 'antes');
  const session = new Session({}); session.state.project = { dir }; session.state.problems = [{ file: 'App.js', line: 2, message: 'falta ;' }];
  const calls = [];
  const run = (file, args, { input, onLine, cwd }) => { calls.push({ args, input, cwd }); return { kill() {}, done: (async () => {
    await writeFile(path.join(dir, 'App.js'), 'depois'); await writeFile(path.join(dir, 'Nova.js'), 'x');
    onLine('{"type":"stream_event","event":{"type":"content_block_delta","delta":{"type":"text_delta","text":"Pronto."}}}');
    onLine('{"type":"result","subtype":"success","session_id":"abcdefgh-1234"}'); return { code: 0 };
  })() }; };
  const a = new Assist(session, { run, locate: async () => 'claude.exe' });
  await a.ask({ who: 'claude', text: 'mude' });
  const m = a.messages[1];
  assert.equal(m.text, 'Pronto.'); assert.deepEqual(m.files.sort(), ['App.js', 'Nova.js']); assert.equal(a.view.messages[1].undo, true);
  assert.match(calls[0].input, /falta ;[\s\S]*Pedido: mude/); assert.equal(calls[0].cwd, dir); assert.ok(!calls[0].args.join(' ').includes('Bash'));
  await a.undo(1);
  assert.equal((await files.read(dir, 'App.js')).text, 'antes'); await assert.rejects(files.read(dir, 'Nova.js'));
  await a.ask({ who: 'claude', text: 'de novo' });
  assert.ok(calls[1].args.includes('abcdefgh-1234'));
  await writeFile(path.join(dir, 'App.js'), 'da pessoa');
  await assert.rejects(a.undo(3), /mudou depois/); assert.equal((await files.read(dir, 'Nova.js')).text, 'x');
});

test('assistente: só conversa quando não pode editar, e o texto do pedido nunca vira argumento', () => {
  assert.ok(!argsFor('claude', { edit: false }).join(' ').match(/Edit|Write/)); assert.ok(argsFor('codex', { edit: false }).includes('sandbox_mode=read-only'));
  assert.throws(() => argsFor('codex', { thread: 'a & calc', edit: true }));
  assert.match(argsFor('claude', { model: 'opus', effort: 'high' }).join(' '), /--model opus --effort high/); assert.match(argsFor('codex', { thread: 'abcdefgh-1', model: 'gpt-6-sol', effort: 'low' }).join(' '), /-c model=gpt-6-sol -c model_reasoning_effort=low abcdefgh-1 -$/);
  for (const bad of [{ model: 'x & calc' }, { model: '--help' }, { model: 'a"b' }, { effort: 'low;x' }]) assert.throws(() => argsFor('codex', bad), /desconhecido/);
  assert.equal(parse('codex', '{"type":"item.completed","item":{"type":"agent_message","text":"oi"}}').delta, 'oi');
});

test('idiomas: toda tradução está completa e os avisos com partes variáveis são reconhecidos', async () => {
  const { table, tr, setLang, guess } = await import('../ui/strings.js');
  const parts = (s) => (s.match(/\{\d\}/g) ?? []).sort().join();
  for (const [pt, all] of Object.entries(table)) {
    assert.equal(all.length, 2, pt);
    for (const s of all) assert.ok(s && parts(s) === parts(pt), pt);
  }
  setLang('en');
  assert.deepEqual([tr('Compilando o app...'), tr('3 de 9 testes falharam.'), tr('let x = 1')], ['Building the app...', '3 of 9 tests failed.', 'let x = 1']);
  setLang('es');
  assert.equal(tr('Fechar {0}', 'A.js'), 'Cerrar A.js');
  setLang('pt');
  assert.deepEqual(['pt-BR', 'es-MX', 'fr-FR'].map(guess), ['pt', 'es', 'en']);
});

test('novo app: toda tecnologia tem as três arquiteturas, com textos no idioma e sem caminho solto', async () => {
  const words = { NAME: 'Loja', TITLE: 'Tarefas', NEW: 'Nova', ADD: 'Adicionar', EMPTY: 'Nada', MEMORY: 'Memória' };
  for (const tech of TECHS) for (const arch of ARCHS) {
    const files = await template(tech, arch, words);
    assert.ok(files.length > 0, `${tech} ${arch}`);
    for (const [file, text] of files) { assert.ok(!path.isAbsolute(file) && !file.includes('..')); assert.doesNotMatch(text, /@@|undefined/, file); }
  }
});

test('novo app: cria Expo na pasta, não passa por cima e não deixa nada pela metade', async (t) => {
  const parent = await folder(t, {}), engine = { create: async (n) => { await mkdir(path.join(parent, n)); throw new Error('sem internet'); } };
  const dir = await create(engine, { name: 'Loja', org: 'com.empresa', parent, tech: 'expo', arch: 'layers', lang: 'en' });
  assert.equal((await detectProject(dir)).kind, 'expo');
  assert.ok((await files.read(dir, 'src/features/tasks/presentation/TaskListScreen.tsx')).text.includes('No tasks yet.'));
  assert.ok((await files.read(dir, 'app.json')).text.includes('com.empresa.loja'));
  await assert.rejects(create(engine, { name: 'Loja', org: 'com.empresa', parent, tech: 'expo' }), /Já existe/);
  await assert.rejects(create(engine, { name: 'Outro', org: 'com.empresa', parent, tech: 'flutter' }), /sem internet/);
  await assert.rejects(detectProject(path.join(parent, 'Outro')), /não existe/);
});

test('novo app: avisa quando falta o que a tecnologia usa', async () => {
  const engine = { check: async () => ({ wsl: true, isim: true, tools: true, version: 'isim 1' }), kits: async () => ({ react: true, flutter: false }) };
  const pc = { disk: async () => ({ bavail: 1e8, bsize: 4096 }), mem: () => 16e9 };
  assert.equal((await diagnose(engine, { ...pc, tech: 'expo' })).ready, true);
  const f = await diagnose(engine, { ...pc, tech: 'flutter' });
  assert.deepEqual([f.ready, f.items.at(-1).id, f.items.at(-1).ok], [false, 'flutter', false]);
});

// Serviço de linguagem falso: responde como o de verdade, com a pasta do projeto no Linux.
function fakeService(reply) {
  const child = new EventEmitter(), got = [];
  child.stdout = new EventEmitter(); child.stderr = new EventEmitter(); child.kill = () => child.emit('close', 0);
  const say = (m) => { const b = Buffer.from(JSON.stringify(m)); child.stdout.emit('data', Buffer.concat([Buffer.from(`Content-Length: ${b.length}\r\n\r\n`), b])); };
  const read = messageReader((m) => { got.push(m); if (m.id !== undefined) setImmediate(() => say({ id: m.id, result: m.method === 'initialize' ? { capabilities: {} } : reply(m) })); });
  child.stdin = Object.assign(new EventEmitter(), { writable: true, write: read, end() {} });
  setImmediate(() => child.stderr.emit('data', 'ARQUIVO:/mnt/c/apps/Meu App/Views/Tela.swift\nRAIZ:/mnt/c/apps/Meu App\nPASTA:/cache\n'));
  return { child, got, say };
}

test('editor: traduz caminhos, só acusa erro no que é do app e fecha o arquivo', async (t) => {
  const tela = 'file:///mnt/c/apps/Meu%20App/Views/Tela.swift', at = { start: { line: 2, character: 7 }, end: { line: 2, character: 11 } };
  const service = fakeService((m) => ({ 'textDocument/definition': [{ uri: tela, range: at }, { uri: 'file:///sdk/SwiftUI.swift', range: at }] })[m.method] ?? null);
  const session = new Session({}), ide = new Ide(session, { open: () => service.child, run: fake(() => ({ lines: [] })).run }), events = [];
  t.after(() => ide.stop());
  session.on('event', (e) => e.type === 'ide' && events.push(e));
  session.set({ project: { ...project, kind: 'xcode' } });
  assert.equal((await ide.change({ path: 'Leia.md', text: '' })).on, false);
  assert.deepEqual(await ide.ask({ what: 'definition', path: 'Views/Tela.swift', text: 'a', line: 0, character: 0 }), [{ path: 'Views/Tela.swift', range: at }]);
  await ide.change({ path: 'Testes/T.swift', text: 'b' });
  const wrong = [{ severity: 1, message: 'ruim', range: at }];
  for (const uri of [tela, 'file:///mnt/c/apps/Meu%20App/Testes/T.swift']) service.say({ method: 'textDocument/publishDiagnostics', params: { uri, diagnostics: wrong } });
  assert.deepEqual(events.map((e) => [e.path, e.items.length]), [['Views/Tela.swift', 1], ['Testes/T.swift', 0]]);
  assert.equal(session.typing.get('Views/Tela.swift')[0].line, 3);
  ide.close({ path: 'Views/Tela.swift' });
  assert.equal(service.got.at(-1).method, 'textDocument/didClose');
  await assert.rejects(ide.ask({ what: 'apagar', path: 'Views/Tela.swift', text: 'a' }), /desconhecido/);
  await assert.rejects(ide.ask({ what: 'rename', path: 'Views/Tela.swift', text: 'a', newName: 'a b' }), /nome/);
});

test('editor: mensagens do serviço chegam inteiras mesmo picadas', () => {
  const got = [], read = messageReader((m) => got.push(m)), b = Buffer.from('Content-Length: 11\r\n\r\n{"id":"é"}Content-Length: 8\r\n\r\n{"id":2}');
  for (const byte of b) read(Buffer.from([byte]));
  assert.deepEqual(got, [{ id: 'é' }, { id: 2 }]);
});

test('busca: acha, respeita as opções, troca e desfaz sem estragar o resto', async (t) => {
  const dir = await folder(t, { 'A.swift': 'let Total = 1\r\nlet totals = total(2)\r\n', 'b.bin': Buffer.from([1, 0, 2]), 'latin.txt': Buffer.from([0x74, 0x6f, 0x74, 0x61, 0x6c, 0xe9]), 'package-lock.json': 'total' });
  const n = async (o) => (await files.search(dir, o)).total;
  assert.deepEqual([await n({ q: 'total' }), await n({ q: 'total', exact: true }), await n({ q: 'total', word: true }), await n({ q: 'to.al\\(', regex: true }), await n({ q: 'to.al' }), await n({ q: '' })], [3, 2, 2, 1, 0, 0]);
  const m = (await files.search(dir, { q: 'totals' })).files[0].matches[0];
  assert.deepEqual([m.line, m.column, m.length], [2, 5, 6]);
  assert.equal(await n({ q: 'novo', unsaved: { 'A.swift': 'novo' } }), 1);
  await assert.rejects(n({ q: '(', regex: true }), /não é válida/);
  const r = await files.replace(dir, { q: 'total', word: true, to: '$&x' });
  assert.equal((await files.read(dir, 'A.swift')).text, 'let $&x = 1\r\nlet totals = $&x(2)\r\n');
  await files.undoReplace(dir, r.done);
  assert.equal((await files.read(dir, 'A.swift')).text, 'let Total = 1\r\nlet totals = total(2)\r\n');
  await files.replace(dir, { q: 'let (\\w+)', regex: true, to: 'var $1_' });
  assert.match((await files.read(dir, 'A.swift')).text, /^var Total_ = 1\r\nvar totals_/);
  await assert.rejects(files.undoReplace(dir, r.done), /mudou/);
});

test('arquivos: move e renomeia só dentro do projeto e nunca por cima de outro', async (t) => {
  const dir = await folder(t, { 'a.swift': '1', 'b.swift': '2', Telas: null });
  assert.equal((await files.move(dir, 'a.swift', 'A.swift')).path, 'A.swift');
  assert.equal((await files.move(dir, 'A.swift', 'Telas/Nova/A.swift')).path, 'Telas/Nova/A.swift');
  assert.equal((await files.read(dir, 'Telas/Nova/A.swift')).text, '1');
  for (const [from, to] of [['b.swift', 'Telas/Nova/A.swift'], ['Telas', 'Telas/Nova/Telas'], ['b.swift', '../b.swift'], ['b.swift', 'x:y'], ['b.swift', 'App.xcodeproj/b'], ['nada', 'c'], ['', 'c']]) await assert.rejects(files.move(dir, from, to), undefined, `${from} > ${to}`);
  assert.equal((await files.read(dir, 'b.swift')).text, '2');
});

test('projeto Xcode antigo: a lista de arquivos acompanha criar, renomear, mover e apagar', () => {
  const ID = (n) => String(n).padStart(24, 'A'), P = `// !$*UTF8*$!
{
	objects = {

/* Begin PBXBuildFile section */
		${ID(1)} /* Tela.swift in Sources */ = {isa = PBXBuildFile; fileRef = ${ID(2)} /* Tela.swift */; };
/* End PBXBuildFile section */

/* Begin PBXFileReference section */
		${ID(2)} /* Tela.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = Tela.swift; sourceTree = "<group>"; };
/* End PBXFileReference section */

/* Begin PBXGroup section */
		${ID(3)} = {
			isa = PBXGroup;
			children = (
				${ID(4)} /* App */,
			);
			sourceTree = "<group>";
		};
		${ID(4)} /* App */ = {
			isa = PBXGroup;
			children = (
				${ID(2)} /* Tela.swift */,
			);
			path = App;
			sourceTree = "<group>";
		};
/* End PBXGroup section */

		${ID(5)} /* Sources */ = {
			isa = PBXSourcesBuildPhase;
			files = (
				${ID(1)} /* Tela.swift in Sources */,
			);
		};
				INFOPLIST_FILE = App/Info.plist;
	};
}
`;
  assert.match(xcode.moved(P, 'App/Tela.swift', 'App/Início.swift'), /\/\* Início\.swift \*\/ = \{isa = PBXFileReference; lastKnownFileType = sourcecode\.swift; path = "Início\.swift"; sourceTree = "<group>"/);
  assert.match(xcode.moved(P, 'App/Tela.swift', 'Telas/Tela.swift'), /name = Tela\.swift; path = Telas\/Tela\.swift; sourceTree = SOURCE_ROOT/);
  const dir = xcode.moved(P, 'App', 'Loja');
  assert.match(dir, /path = Loja;\n/); assert.match(dir, /INFOPLIST_FILE = Loja\/Info\.plist;/); assert.match(dir, /path = Tela\.swift; sourceTree = "<group>"/);
  assert.doesNotMatch(xcode.removed(P, 'App/Tela.swift'), /Tela/);
  const more = xcode.added(P, 'App/Views/Nova.swift');
  assert.equal(more.match(/Nova\.swift in Sources \*\//g).length, 2); assert.match(more, /path = Views\/Nova\.swift/);
  assert.equal(xcode.removed(more, 'App/Views'), P);
  assert.equal(xcode.added(P, 'App/foto.png'), P);
});

test('imports: acompanham o arquivo ou a pasta que muda de lugar', () => {
  const all = new Set(['src/a/Tela.tsx', 'src/a/linha.ts', 'src/ui/index.ts', 'src/ui/Botao.tsx', 'assets/x.png', 'App.tsx', 'lib/a/t.dart', 'lib/a/u.dart', 'lib/main.dart']);
  const aliases = aliasesOf('{ // nota\n "extends": "expo/tsconfig.base", "compilerOptions": { "paths": { "@/*": ["./src/*"], } } }');
  const go = (text, file, from, to) => relink(text, file, { from, to, all, aliases, pkg: 'app' });
  assert.deepEqual(aliases, [{ prefix: '@/', dir: 'src/' }]);
  assert.equal(go("import { T } from './src/a/Tela';", 'App.tsx', 'src/a/Tela.tsx', 'src/b/Nova.tsx'), "import { T } from './src/b/Nova';");
  assert.equal(go('import T from "@/a/Tela"; import R from "react"; import("./src/ui")', 'App.tsx', 'src', 'fonte'), 'import T from "./fonte/a/Tela"; import R from "react"; import("./fonte/ui")');
  assert.equal(go("import '@/a/Tela'", 'App.tsx', 'src/a', 'src/z'), "import '@/z/Tela'");
  assert.equal(go("import l from './linha'; import { B } from '../ui'; require('../../assets/x.png')", 'src/a/Tela.tsx', 'src/a/Tela.tsx', 'Tela.tsx'), "import l from './src/a/linha'; import { B } from './src/ui'; require('./assets/x.png')");
  assert.equal(go("import l from './linha'; import { B } from '../ui'", 'src/a/Tela.tsx', 'src/a', 'src/b'), "import l from './linha'; import { B } from '../ui'");
  assert.equal(go("export * from '../ui/index'", 'src/a/Tela.tsx', 'src/ui', 'src/a/ui'), "export * from './ui/index'");
  assert.equal(go("import 'package:app/a/t.dart';\nimport 'package:flutter/a/t.dart';\nimport 'a/u.dart' as u;", 'lib/main.dart', 'lib/a', 'lib/b/c'), "import 'package:app/b/c/t.dart';\nimport 'package:flutter/a/t.dart';\nimport 'b/c/u.dart' as u;");
  assert.equal(go("import 'u.dart';\nimport '../main.dart';", 'lib/a/t.dart', 'lib/a/t.dart', 'lib/t.dart'), "import 'a/u.dart';\nimport 'main.dart';");
});

test('terminal: acha a porta do Metro no endereço que o Expo abre', () => {
  assert.deepEqual(['exp://192.168.0.5:8081', 'exp://127.0.0.1:8082/--/x', 'exp://abc.exp.direct', 'exp+loja://expo-development-client/?url=http%3A%2F%2F10.0.0.2%3A8083', 'loja://produto/1', 'https://a.com/x', 'nada'].map(metroPort), [8081, 8082, 8081, 8083, null, null, null]);
  const list = phones({ device: 'on' }, 'iphone15');
  assert.deepEqual([list[0].id, list[0].on, list.filter((p) => p.on).length, new Set(list.map((p) => p.udid)).size], ['iphone15', true, 1, list.length]);
});

test('ponte do Metro: leva conexões simultâneas nos dois sentidos e fecha', async (t) => {
  const big = 'x'.repeat(300_000), server = http.createServer((q, r) => r.end(q.url === '/status' ? 'packager-status:running' : big + q.url)).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r)); t.after(() => server.close());
  const { port } = server.address(); assert.equal(await findMetro(port), '127.0.0.1');
  const child = new EventEmitter(), got = new Map(); Object.assign(child, { stdout: new EventEmitter(), stderr: new EventEmitter(), stdin: new PassThrough(), kill() {} });
  child.stdin.on('data', blocks((n, type, data) => { const o = got.get(n) ?? { text: '', end: false }; got.set(n, o); if (type === 'D') o.text += data; if (type === 'F') o.end = true; }));
  const lines = [], b = bridge({ port, host: '127.0.0.1' }, { open: () => child, onLine: (l) => lines.push(l) });
  child.stderr.emit('data', 'NOMAC-VI'); child.stderr.emit('data', 'VO\n'); assert.deepEqual(lines, ['NOMAC-VIVO']);
  for (const n of [1, 2]) { child.stdout.emit('data', block(n, 'A')); child.stdout.emit('data', block(n, 'D', Buffer.from(`GET /${n} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`))); }
  for (let i = 0; i < 100 && ![1, 2].every((n) => got.get(n)?.end); i += 1) await new Promise((r) => { setTimeout(r, 20); });
  for (const n of [1, 2]) { assert.ok(got.get(n).text.endsWith(`x/${n}`)); assert.ok(got.get(n).text.length > 300_000); }
  // o Metro fechou: a ponte solta a porta sozinha
  const freed = new Promise((r) => { child.stdin.on('end', r); }); server.close(); server.closeAllConnections(); await freed;
  child.emit('close', 0); assert.equal((await b.done).code, 0);
});

/* ---------- Conta e publicação ---------- */
const fakeCli = (reply) => { const calls = []; return { calls, run: (file, args, { onLine }) => {
  let end; const done = new Promise((r) => { end = (code) => r({ code }); }), p = { args, wrote: [], done, killed: false, kill() { p.killed = true; end(-1); }, write(t) { p.wrote.push(t); reply(p, onLine, end, t); } };
  calls.push(p); setImmediate(() => reply(p, onLine, end)); return p;
} }; };
const until = async (fn) => { for (let i = 0; i < 200 && !fn(); i++) await new Promise((r) => { setTimeout(r, 5); }); assert.ok(fn()); };

test('conta: o Claude faz o login no navegador, aceita o código da página e nunca mostra o endereço', async () => {
  const seen = [], cli = fakeCli((p, line, end, t) => { if (!t) { line('Opening browser'); line('https://claude.ai/oauth/authorize?state=segredo'); } else end(t === 'abc#def\n' ? 0 : 1); });
  const c = new Conta({ run: cli.run, locate: async () => 'claude.exe', notify: (e) => seen.push(e) });
  await c.login('claude'); await until(() => c.view?.step === 'esperando');
  assert.deepEqual(c.view, { who: 'claude', step: 'esperando', link: true, code: true });
  assert.throws(() => c.code('abc\nrm -rf'), /não parece certo/); c.code(' abc#def ');
  await until(() => c.view === null); assert.deepEqual(seen.at(-1), { login: null, who: 'claude', ok: true }); assert.ok(!JSON.stringify(seen).includes('segredo'));
});
test('conta: o Codex só abre a página da OpenAI, e cancelar encerra o programa', async () => {
  const opened = [], seen = []; let url = 'https://auth.openai.com/oauth/authorize?x=1';
  const cli = fakeCli((p, line, end, t) => { const m = t && JSON.parse(t); if (m?.method === 'account/login/start') line(JSON.stringify({ id: 2, result: { authUrl: url } })); });
  const c = new Conta({ run: cli.run, locate: async () => 'codex.cmd', browse: async (u) => { opened.push(u); }, notify: (e) => seen.push(e) });
  await c.login('codex'); await until(() => opened.length); assert.equal(c.view.code, false); c.cancel(); assert.ok(cli.calls[0].killed); assert.equal(c.view, null);
  url = 'https://auth.openai.com.golpe.com/x'; await c.login('codex'); await until(() => seen.at(-1).error); assert.equal(opened.length, 1);
  for (const bad of ['http://claude.ai/x', 'https://claude.ai:99/x', 'https://a@claude.ai/', 'file:///c:/x', 'lixo']) assert.equal(trusted('claude', bad), null);
});
test('conta: os modelos e esforços vêm do programa, sem repetir o padrão nem aceitar nome estranho', async () => {
  const make = (msg) => new Conta({ locate: async () => 'x.exe', run: fakeCli((p, line, end, t) => { if (t) line(JSON.stringify(msg)); }).run });
  assert.deepEqual(await make({ type: 'control_response', response: { response: { models: [{ value: 'default', displayName: 'Default', description: 'Opus 9 · Bom', supportedEffortLevels: ['low', 'novo'] }, { value: 'haiku', displayName: 'Haiku 9', overflow: true }, { value: 'a & b' }] } } }).models('claude'),
    [{ model: null, name: 'Opus 9', more: false, efforts: ['low'], best: 'medium' }, { model: 'haiku', name: 'Haiku 9', more: true, efforts: [], best: 'medium' }]);
  assert.deepEqual(await make({ id: 2, result: { data: [{ model: 'g', displayName: 'G', isDefault: true, defaultReasoningEffort: 'low', supportedReasoningEfforts: [{ reasoningEffort: 'low' }] }, { model: 'h', hidden: true }] } }).models('codex'), [{ model: null, name: 'G', more: false, efforts: ['low'], best: 'low' }]);
});
test('publicar: acha o que a Apple recusa, sem mostrar a chave secreta, e passa quando está certo', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'nomac-pub-')); t.after(() => rm(dir, { recursive: true, force: true }));
  const put = async (f, d) => { await mkdir(path.dirname(path.join(dir, f)), { recursive: true }); await writeFile(path.join(dir, f), d); }, image = (w, type) => { const b = Buffer.alloc(33); b.write('\x89PNG', 0, 'latin1'); b.writeUInt32BE(w, 16); b.writeUInt32BE(w, 20); b[25] = type; return b; };
  const project = { dir, kind: 'expo' }, levels = async () => Object.fromEntries((await review(project)).items.map((i) => [i.id, i]));
  await put('package.json', JSON.stringify({ dependencies: { expo: '1', 'expo-camera': '1', '@react-native-google-signin/google-signin': '1' } }));
  await put('app.json', JSON.stringify({ expo: { name: 'X', version: '1.0.0', icon: './i.png', ios: { bundleIdentifier: 'com.example.x' } } })); await put('i.png', image(512, 2));
  await put('src/a.ts', "// http://localhost:3000\nconst a = 'http://192.168.0.5:3000';\nsignUp();\n"); await put('src/k.ts', `\nconst k = 'sk_live_${'a'.repeat(24)}';`); await put('src/a.test.ts', 'lorem ipsum');
  let r = await levels();
  for (const id of ['id', 'icone', 'segredo']) assert.equal(r[id].level, 'falta', id);
  for (const id of ['NSCameraUsageDescription', 'criptografia', 'local', 'apple', 'excluir']) assert.equal(r[id].level, 'rever', id);
  assert.deepEqual([r.local.line, r.segredo.file, r.segredo.line, r.lorem], [2, 'src/k.ts', 2, undefined]); assert.ok(!JSON.stringify(r).includes('sk_live'));
  await put('app.json', JSON.stringify({ expo: { name: 'X', version: '1.0.0', icon: './i.png', plugins: [['expo-camera', { cameraPermission: 'Para ler o código do produto.' }]], ios: { bundleIdentifier: 'br.com.x.app', config: { usesNonExemptEncryption: false } } } }));
  await put('i.png', image(1024, 6)); await put('src/a.ts', "signUp(); deleteAccount();\nif (__DEV__) url = 'http://localhost:1';"); await put('src/k.ts', ''); await put('package.json', JSON.stringify({ dependencies: { expo: '1', 'expo-camera': '1' } }));
  r = await levels(); assert.deepEqual(Object.values(r).filter((i) => i.level === 'falta' || i.level === 'rever'), []);
});
test('publicar: projeto do Xcode, com os ajustes do app e não os dos testes', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'nomac-pub-')); t.after(() => rm(dir, { recursive: true, force: true }));
  const cfg = (body) => `\t\tAA = {\n\t\t\tisa = XCBuildConfiguration;\n\t\t\tbuildSettings = {\n${body}\n\t\t\t};\n\t\t\tname = Release;\n\t\t};\n`;
  await mkdir(path.join(dir, 'A.xcodeproj')); await writeFile(path.join(dir, 'A.xcodeproj/project.pbxproj'), cfg('PRODUCT_BUNDLE_IDENTIFIER = com.example.ATests;\nTEST_HOST = x;') + cfg('PRODUCT_BUNDLE_IDENTIFIER = "br.com.$(PRODUCT_NAME)";\nPRODUCT_NAME = Loja;\nMARKETING_VERSION = 2.1;\nIPHONEOS_DEPLOYMENT_TARGET = 12.0;\nINFOPLIST_KEY_NSCameraUsageDescription = "Para ler o código da nota.";'));
  await writeFile(path.join(dir, 'A.swift'), 'let c = AVCaptureDevice.self\nlet l = CLLocationManager()\nUserDefaults.standard');
  const r = Object.fromEntries((await review({ dir, kind: 'xcode' }, { problems: [{ kind: 'error' }] })).items.map((i) => [i.id, i]));
  assert.deepEqual([r.id.title[1], r.id.level, r.nome.title[1], r.versao.title[1], r.NSCameraUsageDescription.level], ['br.com.Loja', 'ok', 'Loja', '2.1', 'ok']);
  for (const id of ['erros', 'minimo', 'icone', 'NSLocationWhenInUseUsageDescription', 'motivos']) assert.equal(r[id].level, 'falta', id);
  assert.equal(r.motivos.line, 3); assert.equal(link('constructor'), null); assert.match(link('login'), /^https:\/\/developer\.apple\.com\//);
});
test('layout: acha o que está cortado, sob a câmera, sobreposto ou pequeno, e deixa passar listas, menus e painéis', () => {
  const rows = (...l) => [[0, 'application', 0, 0, 402, 874, 'x'], [1, 'window', 0, 0, 402, 874], ...l].map((r) => r.join('\t')).join('\n'), ids = (...l) => layout(rows(...l), 'iphone17pro').map((i) => i.id), one = (...l) => layout(rows(...l), 'iphone17pro')[0];
  const el = (d, type, x, y, w, h, name) => [d, type, x, y, w, h, '', name, '', '', 'eh'], ok = el(2, 'button', 20, 300, 200, 44, 'Entrar');
  assert.deepEqual([one(ok).level, one(ok).title[1]], ['ok', 'iPhone 17 Pro']);
  assert.deepEqual(ids(ok, el(2, 'staticText', 300, 400, 180, 20, 'Total')), ['layout-corte']);
  assert.deepEqual(ids(ok, el(2, 'button', 20, 900, 200, 44, 'Salvar')), ['layout-corte']);
  assert.deepEqual(ids(ok, el(2, 'staticText', 20, 20, 100, 20, 'Título')), ['layout-barra']);
  assert.deepEqual(ids(ok, el(2, 'staticText', 20, 100, 100, 20, 'A'), el(2, 'staticText', 30, 105, 100, 20, 'B')), ['layout-cima']);
  const s = one(el(2, 'button', 20, 300, 20, 18, 'X')); assert.equal(s.id, 'layout-dedo'); assert.match(s.why[2], /20×18/);
  // rolagem, carrossel, menu guardado ao lado, texto dentro do botão e painel que cobre a tela
  assert.deepEqual(ids(el(2, 'scrollView', 0, 0, 402, 874, ''), el(3, 'staticText', 20, 5, 100, 20, 'A'), el(3, 'button', 380, 200, 120, 44, 'B'), el(3, 'staticText', 20, 1200, 100, 20, 'C')), ['layout']);
  assert.deepEqual(ids(ok, el(2, 'other', -300, 0, 300, 874, ''), el(3, 'button', -280, 100, 200, 44, 'Menu')), ['layout']);
  assert.deepEqual(ids(ok, el(3, 'staticText', 30, 310, 100, 20, 'Entrar agora')), ['layout']);
  assert.deepEqual(ids(el(2, 'other', 0, 0, 402, 874, ''), el(3, 'staticText', 20, 100, 100, 20, 'Atrás'), el(2, 'other', 0, 60, 402, 814, ''), el(3, 'staticText', 20, 100, 100, 20, 'Frente')), ['layout']);
  // React Native: só "other", com nome no texto e na área de toque
  assert.deepEqual(ids(el(2, 'other', 20, 76, 362, 41, 'Loja'), el(2, 'other', 20, 200, 20, 20, 'x'), el(3, 'other', 22, 202, 16, 16, 'x')), ['layout-dedo']);
  assert.deepEqual(ids(el(2, 'other', 20, 76, 482, 41, 'Loja')), ['layout-corte']);
  assert.equal(layout('', 'iphone17pro')[0].level, 'voce');
});
test('publicar e conta: todo texto tem inglês e espanhol', async () => {
  const src = (await Promise.all(['core/publish.js', 'core/layout.js', 'core/account.js', 'core/cloud.js', 'core/cable/index.js', 'core/cable/usb.js', 'core/cable/ipa.js', 'ui/cable.js', 'ui/handset.js', 'core/mirror.js', 'core/cable/build.js', 'core/apple/index.js', 'core/apple/api.js', 'core/apple/sign.js'].map((f) => readFile(new URL(`../${f}`, import.meta.url), 'utf8')))).join('\n').replace(/^\s*(\/\/|import).*$/gm, '');
  const texts = [...src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]).filter((s) => /^[A-ZÉÍÁÀ][^<]*[a-zçãáéíóú}]\s.*[a-zç]/.test(s) || /[.!]$/.test(s) && / /.test(s));
  assert.ok(texts.length > 60); assert.deepEqual(texts.filter((s) => !table[s]), []);
});

// quadro como o do motor: só as faixas pedidas
const quadro = (w, h, parts) => {
  const head = Buffer.alloc(6); head.writeUInt16BE(w); head.writeUInt16BE(h, 2); head.writeUInt16BE(parts.length, 4);
  return Buffer.concat([head, ...parts.map(([y, png]) => { const b = Buffer.alloc(6 + png.length); b.writeUInt16BE(y); b.writeUInt32BE(png.length, 2); b.write(png, 6); return b; })]);
};
const partes = (b) => { const r = {}; for (let o = 10, n = b.readUInt16BE(8); n--;) { const k = b.readUInt32BE(o + 2); r[b.readUInt16BE(o)] = b.toString('utf8', o + 6, o + 6 + k); o += 6 + k; } return r; };

test('tela: guarda as faixas, e a janela atrasada recebe só o mais novo de cada uma', () => {
  const tela = new Tela(), sent = []; let drain;
  const res = { writableNeedDrain: false, write: (b) => sent.push(b), on: (e, f) => { if (e === 'drain') drain = f; } };
  tela.add(quadro(804, 1748, [[0, 'a'], [96, 'b']]));
  const push = feed(tela, res);
  assert.deepEqual(partes(sent[0]), { 0: 'a', 96: 'b' });
  assert.deepEqual([sent[0].readUInt32BE(0), sent[0].readUInt16BE(4), sent[0].readUInt16BE(6)], [sent[0].length - 4, 804, 1748]);
  push(tela.add(quadro(804, 1748, [[96, 'c']])));
  assert.deepEqual(partes(sent[1]), { 96: 'c' });
  res.writableNeedDrain = true;
  push(tela.add(quadro(804, 1748, [[0, 'd']]))); push(tela.add(quadro(804, 1748, [[0, 'e'], [96, 'f']])));
  assert.equal(sent.length, 2);
  res.writableNeedDrain = false; drain();
  assert.deepEqual(partes(sent[2]), { 0: 'e', 96: 'f' });
  push(tela.add(quadro(1748, 804, [[0, 'g']])));      // girou: o que era da tela em pé some
  assert.deepEqual([partes(sent[3]), tela.parts.size], [{ 0: 'g' }, 1]);
});

test('toque ao vivo: chega ao aparelho na ordem, e o que não é toque fica de fora', async () => {
  const ph = phone(), s = new Session(createIsim(fake(built).run, ph.framed));
  await s.power('iphone17');
  s.touch(['d 10.5 20', 'm 10 21.5', 'u 10 22', 'w 5 5 0 -30.2']);
  s.touch(['d 1', 'd 1 2\nx', 'home', 7, 'w 1 2']);
  assert.deepEqual(ph.made[0].sent, [{ toque: ['d 10.5 20', 'm 10 21.5', 'u 10 22', 'w 5 5 0 -30.2'] }]);
});
test('dois dedos e vários tamanhos: cada aparelho recebe o seu, o app novo vai para todos e tudo fecha junto', async () => {
  const ph = phone(), s = new Session(createIsim(fake(built).run, ph.framed));
  assert.throws(() => s.tamanhos.pick(['iphonese']), /Execute o app antes/);
  await s.open(project); await s.launch({ device: 'iphone17' }); ph.made[0].onBlock('F', Buffer.from('png'));
  s.tamanhos.pick(['iphonese', 'iphone17', 'ipadair11']);
  assert.deepEqual(s.state.tamanhos.map((t) => t.id), ['iphonese', 'ipadair11']);
  assert.ok(ph.made[1].args.includes('--extra')); assert.ok(!ph.made[0].args.includes('--extra'));
  s.touch(['p 10 20', 'm 5 5', 'u 5 5'], 'iphonese'); s.input('home', 'iphone17'); s.input('home', 'nenhum');
  assert.deepEqual([ph.made[0].sent, ph.made[1].sent, ph.made[2].sent], [[{ cmd: 'home' }], [{ toque: ['p 10 20', 'm 5 5', 'u 5 5'] }], []]);
  const ys = []; s.on('frame:iphonese', (y) => ys.push(...y)); ph.made[1].onBlock('F', quadro(750, 1334, [[0, 'a']]));
  assert.deepEqual([ys, s.state.tamanhos[0].on, s.tela.size === s.tamanhos.tela('iphonese').size], [[0], true, false]);
  await s.launch({ device: 'iphone17' }); assert.ok(ph.made.slice(0, 3).every((p) => p.sent.at(-1).app));
  s.tamanhos.pick(['ipadair11']); await tick(); assert.deepEqual(s.state.tamanhos.map((t) => t.id), ['ipadair11']);
  assert.throws(() => s.tamanhos.pick(['iphonese', 'iphoneair', 'iphone15', 'ipadair11', 'iphone16pro']), /até quatro/);
  await s.stop(); assert.deepEqual([s.state.tamanhos, s.state.device], [[], 'off']);
});

test('versão nova: compara por número, pergunta uma vez a cada 12 horas e respeita quem escondeu', async () => {
  assert.deepEqual([newer('0.15.0', '0.14.7'), newer('0.9.0', '0.14.7'), newer('0.14.7', '0.14.7'), newer('nada', '0.14.7')], [true, false, false, false]);
  const data = {}, store = { get: (k) => data[k], put: (k, v) => { data[k] = v; } }; let calls = 0;
  const get = async () => { calls += 1; return { ok: true, json: async () => ({ tag_name: 'v0.15.0' }) }; }, ask = (now) => news({ version: '0.14.7', store, get, now });
  assert.equal((await ask(1e12)).version, '0.15.0'); assert.equal((await ask(1e12 + 3600e3)).version, '0.15.0'); assert.equal(calls, 1);
  data.novidade.hidden = '0.15.0'; assert.equal((await ask(1e12 + 13 * 3600e3)).version, null); assert.equal(calls, 2);
  assert.equal((await news({ version: '0.14.7', store: {}, get: async () => { throw new Error('sem rede'); } })).version, null);
});
test('envio pela nuvem: cria o arquivo certo e nunca troca o que já existe', async (t) => {
  const dir = await folder(t, { 'app.json': '{"expo":{"name":"A"}}' }), project = { dir, kind: 'expo' };
  await assert.rejects(cloud.prepare(project), /identificador/);
  await writeFile(path.join(dir, 'app.json'), '{"expo":{"name":"A","ios":{"bundleIdentifier":"br.com.loja.app"}}}');
  await assert.rejects(cloud.check(project), /eas\.json/);
  assert.equal((await cloud.prepare(project)).path, 'eas.json'); assert.deepEqual(await cloud.check(project), { git: false });
  await assert.rejects(cloud.prepare(project), /já existe/);
  assert.equal((await cloud.plan(project)).steps.find((s) => s.id === 'arquivo').done, true);
  const rn = cloud.codemagic({ kind: 'react-native', id: 'br.com.loja.app', container: "Loja d'Ana.xcworkspace", scheme: 'Loja', pods: true, npm: 'npm ci' });
  assert.match(rn, /--workspace 'ios\/Loja d'\\''Ana\.xcworkspace' --scheme 'Loja'/); assert.match(rn, /cd ios && pod install/); assert.match(rn, /bundle_identifier: "br\.com\.loja\.app"/);
  assert.match(cloud.codemagic({ kind: 'flutter', id: 'a.b', container: 'Runner.xcworkspace', scheme: 'Runner', pods: true }), /flutter: stable[\s\S]*flutter build ipa/);
});
test('envio pelo GitHub: a pessoa escolhe, os segredos só vão aos passos da Apple e o arquivo fica no repositório do app', async (t) => {
  const dir = await folder(t, { 'app.json': '{"expo":{"name":"A","ios":{"bundleIdentifier":"br.com.loja.app"}}}', 'package-lock.json': '{}' }), p = { dir, kind: 'expo' }, gh = 'https://github.com/ana/loja.git';
  assert.deepEqual([(await cloud.plan(p)).service, (await cloud.plan(p, { service: 'actions' })).service, (await cloud.plan(p, { service: 'codemagic' })).service], ['eas', 'actions', 'eas']);
  await mkdir(path.join(dir, '.git')); await mkdir(path.join(dir, 'app'));
  await writeFile(path.join(dir, 'app', 'app.json'), '{"expo":{"name":"A","ios":{"bundleIdentifier":"br.com.loja.app"}}}');
  await assert.rejects(cloud.prepare({ dir: path.join(dir, 'app'), kind: 'expo' }, { service: 'actions' }), /repositório maior/);
  const r = await cloud.prepare(p, { service: 'actions' }), text = await readFile(path.join(dir, r.path), 'utf8'); assert.equal(r.path, '.github/workflows/ios-app-store.yml');
  assert.match(text, /expo prebuild[\s\S]*pod install[\s\S]*fetch-signing-files 'br\.com\.loja\.app'[\s\S]*publish --path/); assert.doesNotMatch(text, /undefined|: null|"null"/);
  assert.deepEqual(text.split('      - name: ').filter((s) => /secrets\./.test(s)).map((s) => s.split('\n')[0]), ['Signing', 'Send to TestFlight']);
  const steps = (await cloud.plan(p, { remote: gh })).steps, off = (await cloud.plan(p, { remote: 'https://gitlab.com/ana/loja.git', service: 'actions' })).steps; assert.equal(steps.find((s) => s.id === 'montar').off, false); assert.equal(off.find((s) => s.id === 'montar').off, true);
  assert.equal(cloud.onGithub('git@github.com:ana/loja.git', 'segredos'), 'https://github.com/ana/loja/settings/secrets/actions'); assert.equal(cloud.onGithub('https://evil.com/github.com/a/b', 'acoes'), null); assert.equal(cloud.onGithub(gh, 'x'), null);
  assert.match(cloud.actions({ kind: 'xcode', id: 'a.b', container: "Loja d'Ana.xcodeproj", scheme: 'Loja', pods: false }), /--project 'Loja d'\\''Ana\.xcodeproj' --scheme 'Loja'/);
  assert.match(cloud.newKey(), /^-----BEGIN PRIVATE KEY-----/);
});
test('internet e letra: junta o que mudou, avisa todos os aparelhos e volta a nada no padrão', () => {
  const said = [], session = { state: { device: 'on', ajuste: null }, adjust(a) { this.state.ajuste = a; said.push(a); } }, sim = new Simular(session);
  sim.adjust({ rede: 'sem' }); sim.adjust({ letra: 'XXL' });
  assert.deepEqual(said[1], { rede: 'sem', letra: 'XXL', negrito: false, contraste: false, movimento: false });
  assert.throws(() => sim.adjust({ rede: '5g' })); sim.adjust({ rede: 'normal', letra: 'L' }); assert.equal(said.at(-1), null);
});
test('movimento: confere os graus, guarda como o iPhone está e manda para todos os aparelhos', () => {
  const said = [], session = { state: { device: 'on' }, hold(p) { said.push(p); } }, sim = new Simular(session);
  assert.deepEqual(sim.hold({ frente: 45, lado: -90 }), { posicao: [45, 0, -90] }); assert.deepEqual(said, [[45, 0, -90]]);
  assert.throws(() => sim.hold({ girar: 'x' })); assert.throws(() => sim.hold({ frente: 200 }));
});
test('terminal à vista: o título vai entre aspas, senão o Windows abre o comando nomac no lugar do PowerShell', async () => {
  const { terminalArgs } = await import('../core/terminal.js'), a = terminalArgs('oi'); assert.match(a.join(' '), /start "NoMac" powershell\.exe /); assert.ok(a.at(-1).includes(Buffer.from('oi', 'utf16le').toString('base64')));
});
