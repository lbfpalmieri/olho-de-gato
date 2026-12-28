// Olho de gato: overlay de campanha do Path of Exile 2.
// Lê o Client.txt (o log que o próprio jogo grava) para saber em que área você está, e o painel de
// missões que aparece na tela (OCR do Windows, como um print) para saber o que você já fez.
// Price check: você aperta Ctrl+C em cima de um item (o próprio jogo copia o texto do item) e ele mostra o preço,
// pelo poe.ninja ou pelo site de trade oficial (app/preco.js).
// Buscas salvas: quando VOCÊ clica numa delas no olho, ele cola o texto na caixa de procurar do jogo (Ctrl+F, Ctrl+V e Enter,
// uma vez por clique; app/teclar.ps1). É a única hora em que ele aperta tecla.
// Não lê memória do jogo, não clica em nada no jogo e não faz nada disso sozinho.
const { app, BrowserWindow, globalShortcut, Tray, Menu, ipcMain, screen, nativeImage, dialog, clipboard, shell, net, session } = require('electron');
const fs = require('fs');
const path = require('path');
const { execFile, spawn } = require('child_process');
const precoMod = require('./preco.js');
const invMod = require('./inventario.js');
const teclas = require('./teclas.js');
const atualizador = require('./atualizador.js');
const vidasMod = require('./vidas.js');
const buscasMod = require('./buscas.js');
const fichas = require('./ficha.js');
const mapasMod = require('./mapas.js');
const idioma = require('./idioma.js');
const os = require('os');

const RAIZ = path.join(__dirname, '..');
const ICONE = path.join(RAIZ, 'icone', 'olho.png');
const lugares = require('./lugar');
const LARGURA = lugares.LARGURA;
const PAGINA = 'https://github.com/lbfpalmieri/olho-de-gato/releases/latest';
const TERMOS = 2; // versão dos termos de uso (TERMOS.md). Mudou o texto pra valer? Some 1: todo mundo vê e aceita de novo
const TERMOS_EM = 'https://github.com/lbfpalmieri/olho-de-gato/blob/main/TERMOS.md';
// as regras da GGG que os termos citam: a página oficial, já aberta no trecho (o navegador marca a frase; o que não souber marcar abre na seção)
const POLITICA = 'https://www.pathofexile.com/developer/docs#policy';
const REGRAS = {
  geral: POLITICA,
  leitura: `${POLITICA}:~:text=Apps%20that%20use%20information%20sourced%20from%20the%20screen`,
  macro: `${POLITICA}:~:text=Automation%20of%20key%2Dstrokes`,
};
const GERADOR = 'https://poe2.re/waystone'; // site da comunidade que monta o texto da busca
const VERSOES = 'https://api.github.com/repos/lbfpalmieri/olho-de-gato/releases/latest';
// programas do Windows pelo caminho inteiro (nunca um "powershell.exe" que esteja em outra pasta)
const SYS32 = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32');
const POWERSHELL = path.join(SYS32, 'WindowsPowerShell', 'v1.0', 'powershell.exe');

const args = process.argv.slice(1);
const arg = (n) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
// os modos de teste (print, OLHO_...) só existem rodando pelo código; no programa instalado ficam desligados
const AMB = app.isPackaged ? {} : process.env;
const VERSAO = AMB.OLHO_VERSAO || app.getVersion();
const PORTATIL = app.isPackaged ? process.env.PORTABLE_EXECUTABLE_FILE || null : null;
const MODO_PRINT = app.isPackaged ? null : arg('print');
// modo print (teste): a aba vem do arquivo de estado
function abaDoTeste() {
  try { return JSON.parse(fs.readFileSync(arg('estado'), 'utf8').replace(/^\uFEFF/, '')).aba || 'atos'; } catch { return 'atos'; }
}

// onde ficam a configuração, o progresso e a lista de ícones: na pasta do usuário (instalado), ao lado do programa
// (versão portátil) ou em meus-dados (rodando pelo código)
function pastaDados() {
  const opcoes = [];
  if (AMB.OLHO_DADOS) opcoes.push(path.resolve(AMB.OLHO_DADOS));
  if (!app.isPackaged) opcoes.push(path.join(RAIZ, 'meus-dados'));
  else if (process.env.PORTABLE_EXECUTABLE_DIR) opcoes.push(path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'Olho de Gato - dados'));
  opcoes.push(path.join(app.getPath('userData'), 'dados'));
  for (const d of opcoes) {
    try {
      fs.mkdirSync(d, { recursive: true });
      const prova = path.join(d, `prova-${process.pid}.tmp`);
      fs.writeFileSync(prova, ''); fs.unlinkSync(prova);
      return d;
    } catch {}
  }
  return opcoes[opcoes.length - 1];
}
const DADOS = pastaDados();
const CACHE = path.join(DADOS, 'cache');
const CFG = path.join(DADOS, 'config.json');
const PROG = path.join(DADOS, 'progresso.json');

let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(CFG, 'utf8')) || {}; } catch { cfg = {}; }
// o modo compacto saiu na 1.5.0: agora cada quadro fecha no título. Quem usava começa com os secundários fechados
if (cfg.compacto && !cfg.fechados) cfg.fechados = ['tabela', 'hist', 'ultimos'];
delete cfg.compacto;
if (cfg.teclas && cfg.teclas.compacto) { cfg.teclas.painel = cfg.teclas.painel || cfg.teclas.compacto; delete cfg.teclas.compacto; }
// o idioma do programa: 'misto' (explicação em português, jogo em inglês), 'pt' ou 'en'
idioma.definir(idioma.MODOS.includes(cfg.idioma) ? cfg.idioma : 'misto');
const T = idioma.t;
function salvarCfg() {
  if (MODO_PRINT) return;
  try { fs.writeFileSync(CFG, JSON.stringify(cfg, null, 1)); } catch {}
}

if (!MODO_PRINT && !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  iniciar();
}

function iniciar() {
  let win = null;
  let tray = null;
  let mover = false;
  let visivel = true;
  let jogoAberto = null;
  let LOG = null;
  let pos = 0;
  let resto = '';
  // perso = código do personagem (o nome nunca sai daqui nem vai pra tela); conquistas = "Achivement stored" do log
  const estado = { area: null, nivelArea: null, nome: null, nivel: null, jogo: null, log: null, vistas: [], perso: null, conquistas: [] };

  // ---------- a tela, em pixels de verdade ----------
  // O leitor de tela e o jogo contam em pixels do monitor. As janelas do Electron contam em pixels "lógicos" (com o
  // Windows em 125% ou 150%, são menos que os do monitor). Tudo que é medido na tela fica em pixels de verdade, e só
  // vira lógico na hora de pôr uma janela. A área do jogo vem do app\clip.ps1 (vale pra qualquer resolução, janela ou
  // segundo monitor); antes de ela chegar, vale o monitor principal.
  let areaJogo = null;
  function jogoPx() {
    if (areaJogo) return areaJogo;
    return screen.dipToScreenRect(null, screen.getPrimaryDisplay().bounds);
  }
  // as medidas do jogo foram tiradas em 1080p e crescem com a altura da tela
  const escalaDe = (J) => J.height / 1080;
  const mousePx = () => screen.dipToScreenPoint(screen.getCursorScreenPoint());
  // a janela que cobre o pedaço r da tela: a posição dela (Electron), o zoom (1 px da página = 1 px de uma tela de
  // 1080p, em qualquer monitor) e as funções que levam um ponto da tela pra dentro da página
  function encaixar(r, escala) {
    const area = screen.screenToDipRect(null, { x: Math.floor(r.x), y: Math.floor(r.y), width: Math.ceil(r.width), height: Math.ceil(r.height) });
    const o = screen.dipToScreenPoint({ x: area.x, y: area.y });
    const sf = screen.getDisplayMatching(area).scaleFactor || 1;
    return { area, zoom: escala / sf, px: (x) => (x - o.x) / escala, py: (y) => (y - o.y) / escala };
  }
  function porNoLugar(w, { area, zoom }) {
    const b = w.getBounds();
    if (b.x !== area.x || b.y !== area.y || b.width !== area.width || b.height !== area.height) w.setBounds(area);
    if (Math.abs(w.webContents.getZoomFactor() - zoom) > 0.005) w.webContents.setZoomFactor(zoom);
  }
  // o pedaço da tela que o painel ocupa agora (o leitor pinta de preto, pra não ler o texto do próprio painel);
  // soVisivel = só o que aparece (recolhido, a janela é maior que a bolinha)
  function tapar(soVisivel) {
    if (!win || win.isDestroyed() || !win.isVisible()) return null;
    return screen.dipToScreenRect(win, soVisivel ? aVista() : win.getBounds());
  }
  // o pedaço da janela que aparece de verdade (recolhido, ela é maior que a bolinha e o resto é transparente)
  function aVista() {
    const b = win.getBounds(), c = caixaVisivel;
    if (!c) return b;
    const x = b.x + Math.floor(c.x), y = b.y + Math.floor(c.y);
    return { x, y, width: Math.max(1, Math.min(b.x + b.width - x, Math.ceil(c.w))), height: Math.max(1, Math.min(b.y + b.height - y, Math.ceil(c.h))) };
  }
  // tamanho do painel (menu): 1 = normal
  const tamanho = () => (MODO_PRINT ? 1 : Math.max(0.7, Math.min(2, +cfg.tamanho || 1)));

  // ---------- progresso salvo (o que você marcou ou o jogo mostrou que foi feito), por personagem ----------
  let progresso = {};
  try { progresso = JSON.parse(fs.readFileSync(AMB.OLHO_PROG || PROG, 'utf8')); } catch { progresso = {}; }
  let salvarTimer = null;
  function salvarProgresso() {
    if (MODO_PRINT) return;
    clearTimeout(salvarTimer);
    salvarTimer = setTimeout(() => { try { fs.writeFileSync(AMB.OLHO_PROG || PROG, JSON.stringify(progresso, null, 1)); } catch {} }, 600);
  }
  const codigo = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return 'p' + h.toString(36); };

  // ---------- achar o Client.txt ----------
  let logDoJogo = null; // pelo caminho do programa do jogo (app\clip.ps1): acha em qualquer pasta
  function candidatos() {
    const c = [];
    const steam = ['C:\\Program Files (x86)\\Steam', 'C:\\Program Files\\Steam'];
    for (const r of steam) {
      c.push(path.join(r, 'steamapps', 'common', 'Path of Exile 2', 'logs', 'Client.txt'));
      try {
        const v = fs.readFileSync(path.join(r, 'steamapps', 'libraryfolders.vdf'), 'utf8');
        for (const m of v.matchAll(/"path"\s+"([^"]+)"/g)) {
          c.push(path.join(m[1].replace(/\\\\/g, '\\'), 'steamapps', 'common', 'Path of Exile 2', 'logs', 'Client.txt'));
        }
      } catch {}
    }
    for (const d of 'CDEFGHIJ') {
      c.push(`${d}:\\Program Files (x86)\\Grinding Gear Games\\Path of Exile 2\\logs\\Client.txt`);
      c.push(`${d}:\\Program Files\\Grinding Gear Games\\Path of Exile 2\\logs\\Client.txt`);
      c.push(`${d}:\\SteamLibrary\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt`);
      c.push(`${d}:\\Games\\Path of Exile 2\\logs\\Client.txt`);
    }
    return c;
  }
  function acharLog() {
    if (AMB.OLHO_LOG) return AMB.OLHO_LOG;
    if (cfg.logPath && fs.existsSync(cfg.logPath)) return cfg.logPath;
    for (const c of [logDoJogo, cfg.logAuto]) if (c && fs.existsSync(c)) return c;
    let melhor = null, t = 0;
    for (const c of candidatos()) {
      try { const s = fs.statSync(c); if (s.mtimeMs > t) { t = s.mtimeMs; melhor = c; } } catch {}
    }
    return melhor;
  }

  // ---------- ler o log ----------
  const reGen = /Generating level (\d+) area "([^"]+)"/;
  const reCena = /\[SCENE\] Set Source \[([^\]]+)\]/;
  const reNivel = /\) (?:is now level|chegou ao nível) (\d+)/; // jogo em inglês ou em português
  const rePerso = /\] : (\S+) \(([^)]+)\) (?:is now level|chegou ao nível) \d+/;
  const reConq = /Achivement stored: (\w+)/;

  // o diário de mapas sai das mesmas linhas do log
  const diario = mapasMod.criar();
  let diarioMudou = false;
  const diarioAgora = () => (!leLog() ? null : { ...(diario.resumo() || {}), tem: !!diario.resumo(), desfaz: diario.desfaz() });
  function mandarDiario() { diarioMudou = false; if (win && !win.isDestroyed()) win.webContents.send('diario', diarioAgora()); }
  function recomecarDiario(volta) {
    if (volta) { if (!diario.desfazer()) return; if (cfg.diarioAntes) cfg.diarioDe = cfg.diarioAntes; else delete cfg.diarioDe; } else { cfg.diarioAntes = cfg.diarioDe || 0; cfg.diarioDe = Date.now(); diario.recomecar(cfg.diarioDe); }
    salvarCfg(); mandarDiario();
  }

  function processar(l, silencioso) {
    if (diario.linha(l)) diarioMudou = true;
    let c = reConq.exec(l);
    if (c) {
      if (!estado.conquistas.some((x) => x.id === c[1])) {
        estado.conquistas.push({ id: c[1], area: estado.area });
        if (!silencioso) enviar('conquista');
      }
      return;
    }
    let m = reGen.exec(l);
    if (m) {
      estado.area = m[2];
      estado.nivelArea = +m[1];
      estado.nome = null;
      if (!estado.vistas.includes(m[2])) estado.vistas.push(m[2]);
      if (!silencioso) { pararTudo(); enviar('area'); } // trocou de área: a janela dos preços já fechou
      return;
    }
    m = reCena.exec(l);
    if (m) {
      const n = m[1];
      if (n === '(null)' || /^(Act|Ato) \d+$/i.test(n) || /^(Interlude|Interlúdio)/i.test(n)) return;
      if (!estado.nome) { estado.nome = n; if (!silencioso) enviar('nome'); }
      return;
    }
    m = reNivel.exec(l);
    if (m && l.includes('[INFO')) {
      const antes = estado.nivel;
      estado.nivel = +m[1];
      const p = rePerso.exec(l);
      const perso = p ? codigo(`${p[1]}|${p[2]}`) : estado.perso;
      if (perso !== estado.perso) { estado.perso = perso; if (!silencioso) enviar('perso'); }
      if (!silencioso && antes !== estado.nivel) enviar('nivel');
    }
  }

  // O arquivo de texto que o jogo escreve sozinho (Client.txt): o programa só LÊ, pra saber a área e os mapas. As regras da
  // GGG deixam ("Third-Party Policy", lida em 28/12), desde que a pessoa saiba: está escrito nos Ajustes, com botão pra
  // desligar. Desligado, o arquivo não é nem aberto.
  const leLog = () => cfg.lerLog !== false;
  function lerInicio() {
    LOG = leLog() ? acharLog() : null;
    estado.log = LOG;
    estado.vistas = [];
    estado.conquistas = [];
    diario.zerar();
    pos = 0; resto = '';
    if (!LOG) return;
    try {
      const st = fs.statSync(LOG);
      const ini = Math.max(0, st.size - 6 * 1024 * 1024);
      const buf = Buffer.alloc(st.size - ini);
      const fd = fs.openSync(LOG, 'r');
      fs.readSync(fd, buf, 0, buf.length, ini);
      fs.closeSync(fd);
      pos = st.size;
      for (const l of buf.toString('utf8').split(/\r?\n/)) processar(l, true);
      if (cfg.diarioDe) diario.desde(+cfg.diarioDe);
      if (jogoAberto === false) diario.parar(st.mtimeMs); // jogo fechado: o relógio parou quando o log parou
    } catch {}
    mandarDiario();
  }

  let procurouLog = 0;
  function lerNovo() {
    if (!leLog()) return;
    if (!LOG) {
      if (Date.now() - procurouLog < 10000) return; // procurar em todos os discos a cada leitura pesaria
      procurouLog = Date.now();
      lerInicio(); if (LOG) enviar('area');
      return;
    }
    let st;
    try { st = fs.statSync(LOG); } catch { return; }
    if (st.size < pos) { pos = 0; resto = ''; }
    if (st.size === pos) return;
    try {
      const len = Math.min(st.size - pos, 8 * 1024 * 1024);
      const buf = Buffer.alloc(len);
      const fd = fs.openSync(LOG, 'r');
      fs.readSync(fd, buf, 0, len, pos);
      fs.closeSync(fd);
      pos += len;
      const ls = (resto + buf.toString('utf8')).split(/\r?\n/);
      resto = ls.pop();
      for (const l of ls) processar(l, false);
    } catch {}
    if (diarioMudou) mandarDiario();
  }

  // ---------- jogo aberto? ----------
  function checarJogo() {
    // só o jogo: pedir a lista de todos os programas gastava uns 200 ms de processador a cada 4 s
    execFile(path.join(SYS32, 'tasklist.exe'), ['/FI', 'IMAGENAME eq PathOfExile*', '/FO', 'CSV', '/NH'], { windowsHide: true }, (e, out) => {
      const on = /PathOfExile/i.test(out || '');
      if (on !== jogoAberto) {
        if (!on) { // o relógio do mapa para: agora, ou na última linha do log se o jogo já estava fechado
          let fim = Date.now();
          if (jogoAberto === null) try { fim = fs.statSync(LOG).mtimeMs; } catch {}
          if (diario.parar(fim)) mandarDiario();
        }
        jogoAberto = on; estado.jogo = on; enviar('jogo');
        if (tray) tray.setToolTip(T(on ? 'Olho de Gato (PoE2)' : 'Olho de Gato: esperando o PoE2 abrir'));
        if (on) {
          jogoAbriu();
          ocrIniciar(); // só abre o leitor (sem olhar a tela), pra responder rápido quando você apertar a tecla
          // e já baixa os desenhos das moedas e runas: sem isso, o primeiro Ctrl+Shift+E no inventário demorava uns 5 s
          if (!MODO_PRINT && cfg.precos !== false) try { trabalhador().postMessage({ tipo: 'carregar' }); } catch {}
        }
        else { pararTudo(); ocrParar(); preparar(); }
      }
      aplicarVisibilidade();
    });
  }

  // com o PoE2 fechado a janela some (pra não ficar em cima da área de trabalho e do navegador);
  // ela aparece nos primeiros 20 s depois de abrir o app, ou 30 s depois do Ctrl+Shift+O, e volta sozinha quando o jogo abre
  let mostrarAte = Date.now() + 20000;
  function aplicarVisibilidade() {
    if (!win || win.isDestroyed() || MODO_PRINT) return;
    const mostrar = visivel && !preso() && (jogoAberto !== false || mover || Date.now() < mostrarAte);
    if (mostrar && !win.isVisible()) { win.showInactive(); win.setAlwaysOnTop(true, 'screen-saver'); }
    if (!mostrar && win.isVisible()) { win.hide(); if (!visivel) pararTudo(); }
  }

  function enviar(tipo) {
    if (win && !win.isDestroyed()) win.webContents.send('estado', { tipo, ...estado, semLog: !leLog() });
  }

  // ---------- ler a tela: SÓ quando você aperta a tecla ----------
  // Regra da GGG (pathofexile.com/developer/docs, "Third-Party Policy", lida em 23/12/2026): "Reading from the screen or
  // clipboard may only be performed once per manual key press". Então, neste programa:
  //   - uma tecla apertada = UMA foto da tela (fotografar), e tudo o que se lê sai daquela foto;
  //   - nada pode fotografar a tela por tempo, nem tentar de novo sozinho. Pra ler outra vez, aperte a tecla outra vez.
  // Quem fotografa é só o pedido "captura" do ocr.ps1, e só fotografar() manda esse pedido. Só há duas teclas que chamam:
  // Ctrl+Shift+E (preços) e Ctrl+Shift+Q (missões). teste\regra-teste.js confere isso no código e no leitor.
  // filaOcr: quem espera cada resposta, na ordem dos pedidos (o leitor responde uma linha por pedido, na mesma ordem)
  let ocr = null, ocrPronto = false, filaOcr = [], semLeitor = false;
  const SEM_LEITOR = 'O Windows deste PC está sem o leitor de texto. Em Configurações › Hora e idioma › Idioma e região, adicione o idioma English (United States).';
  let avisouLeitor = false;
  function avisar(msg, ms) { if (win && !win.isDestroyed()) win.webContents.send('aviso', msg, ms); }
  // abre a busca no navegador (o site de trade oficial), pra você ajustar o filtro e comprar. Sempre avisa na tela:
  // o navegador pode ficar atrás do jogo, e clique que falha calado parece defeito
  async function abrirTrade(id) {
    const url = preco.urlBusca(id);
    if (!url) { avisar('Não deu pra abrir essa busca no trade: desligue alguns mods e busque de novo.', 8000); return; }
    try {
      await shell.openExternal(url);
      avisar('Busca aberta no navegador. Se não apareceu, ela está atrás do jogo: Alt+Tab.', 5000);
    } catch { avisar('O Windows não conseguiu abrir o navegador.', 8000); }
  }
  const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
  function ocrIniciar() {
    if (ocr || MODO_PRINT || process.platform !== 'win32') return;
    let o;
    try {
      o = spawn(POWERSHELL, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'ocr.ps1')], { windowsHide: true });
    } catch { return; }
    ocr = o; ocrPronto = false; filaOcr = [];
    let buf = '';
    o.stdout.on('data', (d) => {
      if (ocr !== o) return;
      buf += d.toString('utf8');
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!l) continue;
        let j; try { j = JSON.parse(l); } catch { continue; }
        if (j.pronto) {
          ocrPronto = true;
          semLeitor = !j.idioma; // Windows sem nenhum leitor de texto instalado (raro): o resto do programa segue
          if (semLeitor && !avisouLeitor) { avisouLeitor = true; avisar(SEM_LEITOR); }
          continue;
        }
        const f = filaOcr.shift();
        if (f) f(j, j.ok ? [].concat(j.linhas || []).filter((x) => x && x.t) : []);
      }
    });
    o.stderr.on('data', () => {});
    o.stdin.on('error', () => {});
    o.on('error', () => {});
    o.on('exit', () => { if (ocr === o) { ocr = null; ocrPronto = false; soltarFila(); } });
  }
  function soltarFila() { const fila = filaOcr; filaOcr = []; for (const f of fila) f({ ok: false }, []); }
  function ocrParar() {
    if (!ocr) return;
    const o = ocr; ocr = null; ocrPronto = false;
    soltarFila();
    try { o.stdin.write('sair\n'); } catch {}
    setTimeout(() => { try { o.kill(); } catch {} }, 1500);
  }
  // um pedido ao leitor; devolve a resposta dele com as linhas lidas ({ ok: false } se falhar ou demorar)
  function pedirOcr(pedido, ms = 8000) {
    return new Promise((res) => {
      if (!ocr || !ocrPronto) { res({ ok: false, linhas: [] }); return; }
      const t = setTimeout(() => res({ ok: false, linhas: [] }), ms);
      const f = (j, linhas) => { clearTimeout(t); res({ ...j, linhas }); };
      filaOcr.push(f);
      try { ocr.stdin.write(`${pedido}\n`); } catch { filaOcr = filaOcr.filter((x) => x !== f); f({ ok: false }, []); }
    });
  }
  // A ÚNICA foto da tela, uma por tecla apertada. O painel do overlay sai pintado de preto (pra não ler o texto dele).
  // Devolve { J } (a área do jogo) ou { erro }.
  let fotos = 0;
  async function fotografar(tecla) {
    ocrIniciar();
    const ini = Date.now();
    while (ocr && !ocrPronto && Date.now() - ini < 9000) await dormir(100);
    if (!ocr || !ocrPronto) return { erro: 'o leitor de tela do Windows não abriu: aperte de novo' };
    if (novRelogio) { novCalada = Date.now() + 25000; verNovidade(); } // as melhorias saem da foto, dão tempo de ver os preços e voltam no mesmo passo
    // os avisos do olho saem da frente antes da foto (um deles tapava as primeiras linhas da lista)
    const avisosFora = (sim) => { if (win && !win.isDestroyed()) win.webContents.send('foto', sim); };
    avisosFora(true);
    await dormir(180);
    const J = jogoPx(), b = tapar(true);
    const r = await pedirOcr(`captura ${J.x} ${J.y} ${J.width} ${J.height}${b ? ` ${b.x} ${b.y} ${b.width} ${b.height}` : ''}`);
    avisosFora(false);
    if (!r.ok) return { erro: 'não consegui ler a tela agora: aperte de novo' };
    if (!r.fg) return { erro: 'deixe o jogo na frente (clique nele) e aperte de novo' };
    fotos++; dbg2(`captura ${fotos}: ${tecla}`);
    return { J };
  }
  // as posições lidas vêm em pixels da tela; as contas da lista são em pixels da área do jogo
  function noJogo(linhas, J) {
    if (!J.x && !J.y) return linhas;
    const m = (l) => ({ ...l, x: l.x - J.x, y: l.y - J.y, r: l.r - J.x, b: l.b - J.y });
    return linhas.map((l) => ({ ...m(l), ws: [].concat(l.ws || []).map(m) }));
  }
  // lê um pedaço pequeno da foto com 4x de aumento (ex.: o "3x" colado no ícone da Expedição); null se falhar
  async function ocrZoom(c, J) {
    const x = Math.max(0, Math.round(c.x)), y = Math.max(0, Math.round(c.y));
    const r = await pedirOcr(`zoom ${J.x + x} ${J.y + y} ${Math.round(c.w)} ${Math.round(c.h)}`);
    return r.ok ? noJogo(r.linhas, J) : null;
  }

  // Ctrl+Shift+Q: lê o painel de missões (embaixo do minimapa, ou o "Quests" do mapa do mundo) e manda o texto pro guia,
  // que marca os passos já feitos
  let lendoTela = false;
  async function lerMissoes() {
    if (MODO_PRINT || lendoTela) return;
    if (!jogoAberto) { avisar('Abra o jogo pra ler as missões.', 6000); return; }
    if (semLeitor) { avisar(SEM_LEITOR); return; }
    lendoTela = true;
    try {
      const f = await fotografar('missoes');
      if (f.erro) { avisar(`Missões: ${f.erro}.`, 6000); return; }
      // o painel de missões fica preso no canto direito, com o tamanho pela altura da tela (vale também em monitor largo)
      const J = f.J, w = Math.min(J.width, Math.round(J.height * 0.5333));
      const r = await pedirOcr(`tela ${J.x + J.width - w} ${J.y + Math.round(J.height * 0.07)} ${Math.round(w * 0.983)} ${Math.round(J.height * 0.68)}`, 20000);
      if (!r.ok) { avisar('Missões: não consegui ler a tela agora, aperte de novo.', 6000); return; }
      if (win && !win.isDestroyed()) win.webContents.send('ocr', { linhas: r.linhas, escala: escalaDe(J) });
    } finally { lendoTela = false; pedirOcr('soltar'); }
  }

  // ---------- price check ----------
  let preco = null;
  function enviarPreco(d) { if (win && !win.isDestroyed()) win.webContents.send('preco', d); }
  // dois Ctrl+C seguidos: o preço do primeiro pode chegar depois do segundo. Ele não toma o lugar do item novo no painel:
  // vai com "atrasado" (aviso próprio e lista dos últimos itens). Em cima da casa do inventário entra normal.
  let pedidoPreco = 0;
  async function checarPreco(t, mouse) {
    const it = precoMod.analisar(t);
    if (AMB.OLHO_DEBUG) try { fs.appendFileSync(AMB.OLHO_DEBUG, `preco: Ctrl+C ${it ? `${it.raridade} ${it.nome}` : 'não é item'}\n`); } catch {}
    if (!it) return;
    const pedido = ++pedidoPreco;
    mostrarAte = Math.max(mostrarAte, Date.now() + 30000);
    aplicarVisibilidade();
    const itemCurto = { nome: it.nome, base: it.base, raridade: it.raridade, pilha: it.pilha, ficha: fichas.fazer(it) };
    enviarPreco({ estado: 'buscando', item: itemCurto });
    // com o mouse numa casa do inventário: "…" em cima dela já (o Ctrl+C pegou), o preço entra quando chegar
    if (mouse) marcarCasa(mouse, null);
    // a busca do trade espera a vez (fila) e o limite do site (cooldown): o aviso mostra quanto falta
    const aviso = (a) => pedido === pedidoPreco && enviarPreco({ estado: 'buscando', item: itemCurto, fila: a.fila || 0, esperaAte: a.espera ? Date.now() + a.espera * 1000 : 0 });
    let r = null;
    try { r = await preco.precificar(t, { aviso }); } catch (e) { r = { item: itemCurto, erro: e.message }; }
    if (r) enviarPreco({ estado: r.erro ? 'erro' : 'ok', ...r, atrasado: pedido !== pedidoPreco });
    if (mouse) { if (r && !r.erro) marcarCasa(mouse, r); else desmarcarCasa(mouse); }
  }
  // no Electron 45 o readText do clipboard pode devolver uma Promise: aceita os dois jeitos
  async function lerClipboard() {
    try { const t = await clipboard.readText(); return typeof t === 'string' ? t : ''; } catch { return null; }
  }
  // Ctrl+C no item: o app\clip.ps1 avisa CADA cópia pelo contador de cópias do Windows, sem abrir a área
  // de transferência. O jeito antigo lia o texto copiado a cada 0,3 s: (1) ler "abre" a área de transferência e, se o
  // jogo copiava bem nessa hora, o Ctrl+C dele falhava; (2) outro programa que mexe nela (ditado por voz) brigava junto;
  // (3) o Ctrl+C no MESMO item de novo não fazia nada (o texto não mudava). Agora o texto é lido uma vez, depois do aviso.
  // Regra da GGG: uma leitura por tecla. Só conta cópia feita PELO jogo, com ele na frente, e cada Ctrl+C é lido UMA vez.
  let clipProc = null, clipQuedas = [], saindo = false;
  let avisouIdioma = 0;
  function vigiarClipboard() {
    if (clipProc || saindo) return;
    const p = spawn(POWERSHELL, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'clip.ps1'), '-Pai', String(process.pid)], { windowsHide: true });
    clipProc = p;
    let buf = '';
    p.stdout.on('data', (d) => {
      buf += d.toString('utf8');
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        let m;
        if ((m = /^copia \d+ (jogo|outro)/.exec(l))) aoCopiar(m[1] === 'jogo', mousePx());
        else if ((m = /^frente (jogo|outro)/.exec(l))) { frenteJogo = m[1] === 'jogo'; atualizarAtalhos(); if (!frenteJogo) pararTudo(); }
        else if ((m = /^janela (-?\d+) (-?\d+) (\d+) (\d+)/.exec(l))) mudouAreaJogo({ x: +m[1], y: +m[2], width: +m[3], height: +m[4] });
        else if ((m = /^exe (.+)$/.exec(l))) achouExe(m[1]);
      }
    });
    p.on('error', () => {});
    p.on('exit', () => {
      if (clipProc === p) clipProc = null;
      if (saindo) return;
      frenteJogo = null; atualizarAtalhos();
      // caiu: abre de novo; caiu 3 vezes em 1 min: avisa e tenta de novo daqui a 30 s
      clipQuedas = [...clipQuedas.filter((t) => Date.now() - t < 60000), Date.now()];
      if (clipQuedas.length < 3) { setTimeout(vigiarClipboard, 1500); return; }
      clipQuedas = [];
      avisar('O aviso do Ctrl+C parou. Tento de novo em 30 segundos.', 8000);
      setTimeout(vigiarClipboard, 30000);
    });
  }
  function mudouAreaJogo(a) {
    if (a.width < 640 || a.height < 480) return; // tela de abertura do jogo
    areaJogo = a;
    dbg2(`area do jogo ${a.x} ${a.y} ${a.width} ${a.height}`);
    // primeira vez: o painel nasce no monitor em que o jogo está
    if (typeof cfg.x !== 'number' && win && !win.isDestroyed() && !mover && !arrasto) mandarModo();
  }
  function achouExe(exe) {
    const c = path.join(path.dirname(exe), 'logs', 'Client.txt');
    if (cfg.logPath || !leLog() || !fs.existsSync(c)) return;
    logDoJogo = c;
    if (cfg.logAuto !== c) { cfg.logAuto = c; salvarCfg(); }
    if (LOG !== c && !AMB.OLHO_LOG) { lerInicio(); enviar('area'); }
  }
  const dbg2 = (m) => { if (AMB.OLHO_DEBUG) try { fs.appendFileSync(AMB.OLHO_DEBUG, `${m}\n`); } catch {} };
  // Ctrl+C no jogo: cada aperto dá UMA leitura. O jogo grava o texto em partes (dois avisos da mesma cópia), então espera
  // 130 ms sem aviso novo antes de ler. Tecla segurada copia de novo a cada instante, e isso ainda é o mesmo aperto: com o
  // mouse no mesmo lugar, não lê; com o mouse andando, espera 260 ms e desiste se os avisos continuarem chegando.
  function umaPorCtrlC(ler) {
    let timer = null, ultima = 0, seguidas = 0, onde = null, rapida = false;
    return (mouse) => {
      const t = Date.now(), d = t - ultima;
      ultima = t; seguidas = d < 250 ? seguidas + 1 : 1;
      if (timer && rapida) { if (seguidas >= 3) { clearTimeout(timer); timer = null; } return; }
      if (timer) clearTimeout(timer);
      else {
        rapida = d < 1100;
        if (rapida && (seguidas > 1 || Math.hypot(mouse.x - onde.x, mouse.y - onde.y) < 12)) return;
        onde = mouse; // o mouse na hora da tecla
      }
      timer = setTimeout(() => { timer = null; ler(onde); }, rapida ? 260 : 130);
    };
  }
  const lerUmaCopia = umaPorCtrlC((mouse) => lerCopia(mouse));
  function aoCopiar(doJogo, mouse) {
    if (doJogo && preso()) { verTrava(); return; }
    if (doJogo && cfg.precos !== false) lerUmaCopia(mouse);
  }
  // Veio vazio? Não tenta de novo sozinho: pede outro Ctrl+C.
  async function lerCopia(mouse) {
    const t = await lerClipboard();
    if (!t) { avisar('Não peguei o item: aperte Ctrl+C de novo.', 4000); return; }
    dbg2(`preco: copiou (${t.length} letras, item=${precoMod.ehItem(t)})`);
    if (precoMod.ehItem(t)) { checarPreco(t, mouse); return; }
    // item copiado com o jogo em espanhol, russo, coreano...: diz o porquê, em vez de não fazer nada
    if (precoMod.ehItemDeOutroIdioma(t) && Date.now() - avisouIdioma > 60000) { avisouIdioma = Date.now(); avisar('Pra ver o preço, o jogo precisa estar em inglês ou em português (Options › Language).'); }
  }

  // ---------- preços que ficam na tela por um tempo ----------
  // O programa não olha a tela sozinho, então não sabe quando a lista ou o inventário fechou: quem diz a hora de o preço
  // sair é o mouse (vidas.js), a troca de área ou o jogo saindo da frente.
  const vidas = new Map(); // nome → { area, tempos, esconder, espera()... }
  let relogioVidas = null;
  function darVida(nome, area, tempos, esconder, espera) {
    const v = vidasMod.nova({ area, tempos: vidasMod.TEMPOS[tempos], mouse: mousePx(), agora: Date.now(), escala: escalaDe(jogoPx()), antes: vidas.get(nome) });
    vidas.set(nome, { ...v, esconder, espera });
    if (!relogioVidas) relogioVidas = setInterval(verVidas, 100);
  }
  function tirarVida(nome) {
    vidas.delete(nome);
    if (!vidas.size) { clearInterval(relogioVidas); relogioVidas = null; }
  }
  function verVidas() {
    const p = mousePx(), t = Date.now();
    for (const [nome, v] of [...vidas]) if (vidasMod.acabou(v, p, t, v.espera && v.espera(t))) { tirarVida(nome); v.esconder(); }
  }

  // ---------- o recado da atualização ----------
  // As melhorias da versão nova, um passo por vez, com imagem (novidade.html). Abre sozinha UMA vez, logo depois da
  // atualização, com ou sem o jogo aberto; a pessoa pula quando quiser e vê de novo pelos Ajustes ou pelo olho perto do relógio.
  // Com o jogo aberto, some quando ele sai da frente e volta com ele.
  // NOVIDADE: mudaram os passos (app\novidade.js)? Troque o número, e cada pessoa vê os novos uma vez.
  const NOV_L = 980, NOV_A = 640, NOVIDADE = '1.5.0-passos';
  let novWin = null, novRelogio = null, novCalada = 0;
  function fecharNovidade() {
    if (novRelogio) { clearInterval(novRelogio); novRelogio = null; }
    if (novWin && !novWin.isDestroyed()) novWin.destroy();
    novWin = null;
    if (cfg.novidade !== NOVIDADE) { cfg.novidade = NOVIDADE; delete cfg.avisoRegra; salvarCfg(); }
  }
  function verNovidade() {
    const pode = Date.now() > novCalada && visivel && !mover && !preso() && !(jogoAberto === true && frenteJogo === false && novWin && !(novWin.isDestroyed() || novWin.isFocused()));
    if (!pode) { if (novWin && !novWin.isDestroyed() && novWin.isVisible()) novWin.hide(); return; }
    if (!novWin || novWin.isDestroyed()) {
      const c = noMeio(NOV_L, NOV_A);
      novWin = new BrowserWindow({
        x: c.x, y: c.y, width: c.width, height: c.height,
        frame: false, transparent: true, resizable: false, maximizable: false, fullscreenable: false, alwaysOnTop: true,
        focusable: jogoAberto !== true, hasShadow: false, show: false, backgroundColor: '#00000000', icon: ICONE, title: T('Olho de Gato: o que mudou'),
        webPreferences: { ...PREF_ROTULOS, partition: 'novidade' },
      });
      encolher(novWin, c.zoom);
      novWin.setAlwaysOnTop(true, 'screen-saver');
      novWin.loadFile(path.join(__dirname, 'novidade.html'));
      return; // aparece na próxima volta, já carregada
    }
    if (novWin.webContents.isLoading() || novWin.isVisible()) return;
    const c = noMeio(NOV_L, NOV_A);
    novWin.setBounds({ x: c.x, y: c.y, width: c.width, height: c.height });
    novWin.showInactive(); novWin.setAlwaysOnTop(true, 'screen-saver');
  }
  function comecarNovidade() { if (!novRelogio) { novRelogio = setInterval(verNovidade, 500); verNovidade(); } }
  function ligarNovidade() { if (!MODO_PRINT && cfg.novidade !== NOVIDADE) comecarNovidade(); }

  // Ctrl+Shift+E: UMA foto da tela. Dela saem os preços do inventário (se estiver aberto) e os da lista da Expedição
  // (Runeshape Combinations, linhas "1x Nome"): o preço aparece AO LADO de cada linha e o mais valioso fica dourado.
  // Rolou a lista ou mudou o inventário: aperte de novo, que ele lê de novo.
  let caixaVisivel = null; // { w, h }: o pedaço da janela do overlay que aparece (recolhido = só a bolinha)
  function enviarTela(d) { if (win && !win.isDestroyed()) win.webContents.send('tela', d); }

  let rotWin = null;
  // partição própria: o zoom dessas janelas (que segue a resolução do jogo) não mexe no zoom do painel
  const PREF_ROTULOS = { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, partition: 'rotulos' };
  function janelaRotulos() {
    if (rotWin && !rotWin.isDestroyed()) return rotWin;
    rotWin = new BrowserWindow({
      x: 0, y: 0, width: 100, height: 100,
      frame: false, transparent: true, resizable: false, movable: false, alwaysOnTop: true,
      skipTaskbar: true, focusable: false, hasShadow: false, show: false, backgroundColor: '#00000000',
      webPreferences: PREF_ROTULOS,
    });
    rotWin.setAlwaysOnTop(true, 'screen-saver');
    rotWin.setIgnoreMouseEvents(true); // não pega clique nenhum: tudo passa pro jogo
    rotWin.loadFile(path.join(__dirname, 'rotulos.html'));
    return rotWin;
  }
  // a janela dos preços cobre só o pedaço da lista (com folga à esquerda pro preço), não a tela inteira: pesa menos
  // pro jogo. J = a área do jogo; os itens vêm em pixels dela. Devolve o lugar da janela e cada preço dentro dela.
  function layoutRotulos(itens, J) {
    const maior = Math.max(...itens.map((x) => x.div)), e = escalaDe(J);
    const x0 = Math.max(0, Math.min(...itens.map((x) => x.pos.x)) - 220 * e), x1 = Math.min(J.width, Math.max(...itens.map((x) => x.pos.r)) + 230 * e);
    const y0 = Math.max(0, Math.min(...itens.map((x) => x.pos.y)) - 20 * e), y1 = Math.min(J.height, Math.max(...itens.map((x) => x.pos.b)) + 20 * e);
    const lugar = encaixar({ x: J.x + x0, y: J.y + y0, width: Math.max(50, x1 - x0), height: Math.max(30, y1 - y0) }, e);
    const px = (x) => lugar.px(J.x + x), py = (y) => lugar.py(J.y + y);
    const lista = itens.map((x) => ({ x: px(x.pos.x), y: py(x.pos.y), r: px(x.pos.r), b: py(x.pos.b), txt: x.txt, unitTxt: x.unitTxt, qtd: x.qtd, cada: !!x.semQtd, melhor: x.div === maior }));
    return { ...lugar, lista };
  }
  function mostrarRotulos(itens) {
    const w = janelaRotulos();
    const J = jogoPx(), e = escalaDe(J), { lista, ...lugar } = layoutRotulos(itens, J);
    const mandar = () => {
      if (w.isDestroyed()) return;
      porNoLugar(w, lugar);
      w.webContents.send('rotulos', { lista });
      if (!w.isVisible()) { w.showInactive(); w.setAlwaysOnTop(true, 'screen-saver'); }
    };
    if (w.webContents.isLoading()) w.webContents.once('did-finish-load', mandar); else mandar();
    // a janela da Expedição vai da beirada esquerda do jogo até a barra de rolagem, logo depois do texto
    const x0 = 0, x1 = Math.max(...itens.map((x) => x.pos.r)) + 60 * e;
    const y0 = Math.min(...itens.map((x) => x.pos.y)) - 60 * e, y1 = Math.max(...itens.map((x) => x.pos.b)) + 60 * e;
    darVida('lista', { x: J.x + x0, y: J.y + y0, width: x1 - x0, height: y1 - y0 }, 'lista', () => { esconderRotulos(); enviarTela({ fim: true }); });
  }
  function esconderRotulos() {
    tirarVida('lista');
    if (rotWin && !rotWin.isDestroyed() && rotWin.isVisible()) { rotWin.webContents.send('rotulos', { lista: [] }); rotWin.hide(); }
  }
  // a lista da Expedição, lida da foto: [{ nome, qtd, txt, pos... }]
  async function lerLista(J) {
    const r = await pedirOcr(`tela ${J.x} ${J.y} ${J.width} ${J.height}`, 20000);
    if (!r.ok) return { erro: 'não consegui ler a tela agora: aperte de novo' };
    const escala = escalaDe(J), linhas = noJogo(r.linhas, J);
    try {
      let itens = await preco.precosNaTela(linhas, escala);
      // linha sem o "3x" (o leitor não pegou, colado no ícone): lê aquele pedacinho da foto de perto
      if (itens.some((x) => x.semQtd)) itens = await preco.completarQtd(linhas, itens, (c) => ocrZoom(c, J), null, escala);
      return { itens: itens.map(({ linha, ...x }) => x), linhas: linhas.length }; // a linha crua só servia pra leitura de perto
    } catch (e) { return { erro: e.message }; }
  }
  let vezTela = 0; // muda quando os preços são tirados no meio da leitura: o resultado que chegar depois não entra
  async function lerTudo() {
    if (MODO_PRINT || lendoTela) return;
    const avisoTela = (msg) => { if (win && !win.isDestroyed()) win.webContents.send('tela-aviso', msg); };
    if (!jogoAberto) { enviarTela({ erro: 'abra o jogo e a tela com os itens (lista da Expedição, Ritual ou inventário)' }); return; }
    lendoTela = true;
    try {
      // os preços da leitura anterior saem antes (senão entram na foto), e o painel aberto recolhe na bolinha: ele fica em
      // cima da lista da Expedição (os dois moram no lado esquerdo)
      esconderRotulos(); esconderInv();
      const abertoAntes = !cfg.recolhido && win && !win.isDestroyed() && win.isVisible();
      if (abertoAntes) alternarRecolhido(true);
      enviarTela({ lendo: true });
      const vez = ++vezTela;
      if (abertoAntes) await dormir(350);
      const f = await fotografar('precos');
      if (f.erro) { pararInv(); enviarTela({ erro: f.erro }); avisoTela(f.erro); return; }
      const inv = await lerInv();
      if (vez !== vezTela) { enviarTela({ fim: true }); return; }
      porInv(inv);
      // janela do Ritual aberta: os preços vão em cima das recompensas (ela e a lista da Expedição nunca abrem juntas)
      const rit = await lerRitual();
      if (vez !== vezTela) { enviarTela({ fim: true }); return; }
      if (rit) {
        if (rit.itens.length) mostrarRitual(rit);
        enviarTela({ itens: rit.itens.map((x) => ({ nome: x.nome, qtd: x.qtd, txt: x.txt, div: x.div })), ritual: true, naTela: rit.itens.length, mostrando: rit.itens.length > 0 });
        if (!rit.itens.length) avisoTela('vi a janela do Ritual, mas nenhuma recompensa com preço conhecido. Em arma, armadura e anel, use o Ctrl+C');
        return;
      }
      const l = semLeitor ? { erro: SEM_LEITOR } : await lerLista(f.J);
      if (vez !== vezTela) { enviarTela({ fim: true }); return; }
      if (l.erro) { enviarTela(inv ? { fim: true } : { erro: l.erro }); if (!inv) avisoTela(l.erro); return; }
      const naLista = l.itens.filter((x) => x.pos);
      if (naLista.length) mostrarRotulos(naLista);
      enviarTela({ itens: l.itens, linhas: l.linhas, naTela: naLista.length, mostrando: naLista.length > 0 });
      // com o painel recolhido ou na aba Atos, avisa quando não achou nada (senão parece que não fez nada)
      if (!naLista.length && !inv) avisoTela(l.itens.length ? `achei ${l.itens.length} itens com preço, mas não a lista da Expedição` : 'não achei a lista da Expedição, a janela do Ritual nem o inventário aberto');
    } finally { lendoTela = false; pedirOcr('soltar'); }
  }
  function pararTudo() { vezTela++; esconderRotulos(); pararInv(); enviarTela({ fim: true }); }

  // ---------- preço no inventário, pelo desenho de cada casa ----------
  // Com o inventário aberto, Ctrl+Shift+E põe o preço em cima de cada moeda, runa, ômen... (o desenho diz qual é, sem
  // passar o mouse; o número da pilha é lido no canto). Ctrl+C num item põe o preço dele em cima da casa em que o mouse
  // está (item raro precisa dos mods: o desenho não basta), sem olhar a tela.
  // Só usa a foto da tecla (os pixels da grade): não lê a memória do jogo, não aperta tecla, não clica.
  let invSeg = null; // { itens, marcas: Map("col,lin" → preço do Ctrl+C) }
  let caixaDesde = 0; // a caixinha da busca detalhada está aberta desde quando (0 = fechada)
  let invWin = null;
  const tmpFoto = path.join(os.tmpdir(), `olho-de-gato-inv-${process.pid}.raw`);
  const tmpNum = path.join(os.tmpdir(), `olho-de-gato-num-${process.pid}.raw`);
  const b64 = (p) => Buffer.from(p, 'utf8').toString('base64'); // caminho com espaço ou acento chega inteiro no leitor
  function gradeTela() { // em pixels da tela
    const J = jogoPx();
    const g = invMod.grade(J.width, J.height);
    return { ...g, x: g.x + J.x, y: g.y + J.y };
  }
  // recorta um pedaço da foto (só os pixels, BGRA) e grava no tmpFoto: quem lê é a thread do inventário (aqui não pode
  // pesar: trava o mouse)
  async function ocrFoto(c) {
    const r = await pedirOcr(`foto ${c.x} ${c.y} ${c.w} ${c.h} ${b64(tmpFoto)}`);
    return r.ok ? { w: r.w, h: r.h } : null;
  }
  // lê o texto de uma imagem montada aqui (os números das pilhas)
  async function ocrCru(n) {
    if (semLeitor) return null;
    try { fs.writeFileSync(tmpNum, n.bgra); } catch { return null; }
    const r = await pedirOcr(`cru ${b64(tmpNum)} ${n.w} ${n.h} ${n.esc || 2}`);
    return r.ok ? r.linhas : null;
  }
  // A comparação das casas com os ícones roda numa thread separada (app/inventario-trabalho.js). Aqui, na thread
  // principal, não pode ter conta pesada: a janela do overlay deixa o clique passar pro jogo com um gancho do mouse
  // do Windows que roda nesta thread, e com ela ocupada o MOUSE TRAVA (dava pra sentir a cada Ctrl+C).
  let trab = null, trabSeq = 0;
  const trabPend = new Map();
  // de onde a lista e os desenhos dos itens podem vir: só dos sites oficiais do jogo
  const SITES_ICONES = /^https:\/\/(www\.pathofexile\.com|web\.poecdn\.com)\//;
  function dbgInv(m) { if (AMB.OLHO_DEBUG) try { fs.appendFileSync(AMB.OLHO_DEBUG, `inventario: ${m}\n`); } catch {} }
  function trabalhador() {
    if (trab) return trab;
    const { Worker } = require('worker_threads');
    const t = new Worker(path.join(__dirname, 'inventario-trabalho.js'), { workerData: { cache: CACHE } });
    t.on('message', async (m) => {
      if (!m) return;
      if (m.tipo === 'lido') { const f = trabPend.get(m.id); trabPend.delete(m.id); if (f) f(m); return; }
      if (m.tipo === 'log') { dbgInv(m.s); return; }
      if (m.tipo === 'texto') {
        const linhas = await ocrCru({ w: m.w, h: m.h, esc: m.esc, bgra: m.bgra });
        if (trab === t) t.postMessage({ tipo: 'texto', k: m.k, linhas });
        return;
      }
      if (m.tipo === 'buscar') {
        try {
          if (!SITES_ICONES.test(String(m.url))) throw new Error('endereço fora da lista');
          const r = await net.fetch(m.url, { headers: m.headers });
          const buf = Buffer.from(await r.arrayBuffer());
          if (trab === t) t.postMessage({ tipo: 'buscar', k: m.k, ok: r.ok, status: r.status, buf });
        } catch (e) { if (trab === t) t.postMessage({ tipo: 'buscar', k: m.k, erro: e.message }); }
      }
    });
    const caiu = (motivo) => {
      if (trab !== t) return;
      trab = null;
      dbgInv(`thread parou: ${motivo}`);
      for (const f of trabPend.values()) f({ erro: 'a leitura do inventário parou' });
      trabPend.clear();
    };
    t.on('error', (e) => caiu(e && e.message));
    t.on('exit', (c) => caiu(`saiu ${c}`));
    trab = t;
    return t;
  }
  function lerNaThread(msg) {
    return new Promise((res) => {
      const id = ++trabSeq;
      const tempo = setTimeout(() => { if (trabPend.delete(id)) res({ erro: 'demorou demais' }); }, 30000);
      trabPend.set(id, (r) => { clearTimeout(tempo); res(r); });
      try { trabalhador().postMessage({ ...msg, tipo: 'ler', id }); } catch (e) { trabPend.delete(id); clearTimeout(tempo); res({ erro: e.message }); }
    });
  }
  // lê o inventário da foto: null se ele não está aberto (ou não deu pra ler)
  async function lerInv() {
    const g = gradeTela();
    const c = { x: Math.floor(g.x - 8), y: Math.floor(g.y - 8), w: Math.ceil(g.s * g.colunas + 16), h: Math.ceil(g.s * g.linhas + 16) };
    const f = await ocrFoto(c);
    if (!f) return null;
    const msg = { arquivo: tmpFoto, w: f.w, h: f.h, g, ox: c.x, oy: c.y, semBaixo: [] };
    let r = await lerNaThread({ ...msg, rapido: true }); // só diz se está aberto
    if (r && r.aberto) r = await lerNaThread({ ...msg, rapido: false });
    if (!r || r.erro) { dbgInv(r ? r.erro : 'sem resposta'); return null; }
    if (!r.aberto) return null;
    let itens = [];
    try { itens = await preco.precosDasCasas(r.casas || []); } catch (e) { dbgInv(e.message); }
    return { g, itens, vazias: new Set(r.vazias || []) };
  }
  // a janela de recompensas do Ritual, na MESMA foto: null se ela não está aberta. Os ômens (e as moedas) saem pelo
  // desenho, como no inventário; o que está cinza (tributo que não chega) só entra quando não há dúvida.
  async function lerRitual() {
    const J = jogoPx();
    const grades = invMod.gradesRitual(J.width, J.height).map((g) => ({ ...g, x: g.x + J.x, y: g.y + J.y }));
    if (!grades.length) return null;
    const x0 = Math.max(J.x, Math.floor(Math.min(...grades.map((g) => g.x)) - 8)), x1 = Math.min(J.x + J.width, Math.ceil(Math.max(...grades.map((g) => g.x + g.s * g.colunas)) + 8));
    const c = { x: x0, y: Math.floor(grades[0].y - 8), w: x1 - x0, h: Math.ceil(grades[0].s * grades[0].linhas + 16) };
    const f = await ocrFoto(c);
    if (!f) return null;
    const r = await lerNaThread({ arquivo: tmpFoto, w: f.w, h: f.h, grades, ox: c.x, oy: c.y });
    if (!r || r.erro) { dbgInv(`ritual: ${r ? r.erro : 'sem resposta'}`); return null; }
    if (!r.aberto) return null;
    let itens = [];
    try { itens = await preco.precosDasCasas(r.casas || []); } catch (e) { dbgInv(e.message); }
    dbgInv(`ritual: ${(r.casas || []).length} casas, ${itens.length} com preço`);
    return { g: r.g, itens };
  }
  // o preço de cada recompensa, na mesma janela da lista da Expedição (nunca aparecem juntas): não pega clique nenhum
  function mostrarRitual({ g, itens }) {
    const w = janelaRotulos();
    const { casas: _c, lista, grade, ...lugar } = layoutInv(itens, new Map(), g, jogoPx());
    const mandar = () => {
      if (w.isDestroyed()) return;
      porNoLugar(w, lugar);
      w.webContents.send('rotulos', { casas: lista, grade });
      if (!w.isVisible()) { w.showInactive(); w.setAlwaysOnTop(true, 'screen-saver'); }
    };
    if (w.webContents.isLoading()) w.webContents.once('did-finish-load', mandar); else mandar();
    const folga = g.s * 0.6;
    darVida('lista', { x: g.x - folga, y: g.y - folga, width: g.s * g.colunas + 2 * folga, height: g.s * g.linhas + 2 * folga }, 'ritual', () => { esconderRotulos(); enviarTela({ fim: true }); });
  }
  // põe na tela o que a leitura achou. O preço do Ctrl+C fica, a não ser que a casa tenha ficado vazia ou com outro item
  function porInv(inv) {
    if (!inv) { pararInv(); return; }
    const marcas = invSeg ? invSeg.marcas : new Map();
    const desenho = new Map(inv.itens.map((x) => [x.chave, x]));
    for (const [k, m] of [...marcas]) {
      const d = desenho.get(k);
      if (inv.vazias.has(k) || (d && m.nome && !m.pendente && d.nome !== m.nome)) marcas.delete(k);
    }
    invSeg = { itens: inv.itens, marcas };
    mostrarInv(inv.g);
  }
  function pararInv() {
    invSeg = null;
    esconderInv();
    if (win && !win.isDestroyed()) win.webContents.send('inventario', null);
  }
  // o preço que o Ctrl+C achou, curto, pra caber em cima da casa
  function precoCurto(r) {
    if (r.fonte === 'ninja' && r.totalTxt) return { txt: r.totalTxt, div: r.total || 0 };
    if (r.fonte === 'ninja-base' && r.possiveis && r.possiveis.length) {
      const v = r.possiveis.map((x) => x.div).filter((x) => x != null);
      // único sem identificar: pode ser mais de um; mostra o mais barato com "+"
      return { txt: v.length > 1 ? `${preco.txt(Math.min(...v))}+` : r.possiveis[0].txt, div: v.length ? Math.min(...v) : 0, duvida: v.length > 1 };
    }
    if (r.fonte === 'trade') return r.estimativa != null ? { txt: r.estimativaTxt, div: r.estimativa, duvida: !!r.poucos } : { txt: 'sem igual', div: 0, nada: true };
    return null;
  }
  // a busca do trade de um item (raro): o que a caixinha da busca detalhada precisa (filtros com o valor do item)
  function ajusteDaBusca(r) {
    if (!r || r.fonte !== 'trade' || !r.ref || !Array.isArray(r.filtros) || !r.filtros.length) return null;
    return {
      ref: r.ref, id: r.id || null, total: r.total || 0, txt: r.estimativaTxt || null,
      filtros: r.filtros.map((f) => ({ texto: f.texto, v: f.v, tipo: f.tipo, tier: f.tier || null, bom: !!f.bom, noTotal: !!f.noTotal, ativo: f.ativo !== false, min: f.min })),
    };
  }
  function casaDoMouse(mouse, g) {
    const col = Math.floor((mouse.x - g.x) / g.s), lin = Math.floor((mouse.y - g.y) / g.s);
    return col < 0 || lin < 0 || col >= g.colunas || lin >= g.linhas ? null : { col, lin, chave: `${col},${lin}` };
  }
  // r = null: o Ctrl+C acabou de acontecer, o preço ainda vem ("…")
  function marcarCasa(mouse, r) {
    const g = gradeTela();
    const c = casaDoMouse(mouse, g);
    if (!c || MODO_PRINT) return;
    const p = r ? precoCurto(r) : { txt: '…', div: 0, pendente: true, em: Date.now() };
    if (!p) { desmarcarCasa(mouse); return; }
    // o preço demorou e as marcas já saíram da tela: não volta (o inventário pode ter fechado); ele aparece no aviso do olho
    if (r && !(invSeg && invSeg.marcas.has(c.chave))) return;
    const rar = r && r.item && r.item.raridade;
    if (!invSeg) invSeg = { itens: [], marcas: new Map() };
    invSeg.marcas.set(c.chave, { col: c.col, lin: c.lin, ...p, nome: r && r.item ? r.item.nomeEn || r.item.nome : '', aj: ajusteDaBusca(r), raridade: rar === 'Unique' ? 'unico' : rar === 'Rare' ? 'raro' : rar === 'Magic' ? 'magico' : rar === 'Normal' ? 'normal' : '' });
    mostrarInv(g);
  }
  function desmarcarCasa(mouse) {
    const g = gradeTela();
    const c = casaDoMouse(mouse, g);
    const m = c && invSeg && invSeg.marcas.get(c.chave);
    if (!m || !m.pendente) return;
    invSeg.marcas.delete(c.chave);
    mostrarInv(g);
  }
  function janelaInv() {
    if (invWin && !invWin.isDestroyed()) return invWin;
    invWin = new BrowserWindow({
      x: 0, y: 0, width: 100, height: 100,
      frame: false, transparent: true, resizable: false, movable: false, alwaysOnTop: true,
      skipTaskbar: true, focusable: false, hasShadow: false, show: false, backgroundColor: '#00000000',
      webPreferences: PREF_ROTULOS,
    });
    invWin.setAlwaysOnTop(true, 'screen-saver');
    // não pega clique (tudo passa pro jogo), menos em cima do botão da busca detalhada e da caixinha dela: o
    // rotulos.js avisa quando o mouse entra neles (inv-interativo)
    invWin.setIgnoreMouseEvents(true, { forward: true });
    invWin.loadFile(path.join(__dirname, 'rotulos.html'));
    return invWin;
  }
  // a janela cobre só a grade do inventário. g e J (a área do jogo) em pixels da tela. Devolve o lugar da janela e
  // cada preço dentro dela.
  function layoutInv(itens, marcas, g, J) {
    const e = escalaDe(J);
    const lugar = encaixar(lugares.areaInv(J, g, e), e);
    const s = g.s / e; // o lado da casa, dentro da página
    // casa com preço do Ctrl+C: vale o dele (leu o item inteiro), não o do desenho
    const casas = [
      ...itens.filter((x) => !marcas.has(`${x.col},${x.lin}`)).map((x) => ({ col: x.col, lin: x.lin, txt: x.txt, div: x.div, duvida: x.ambiguo, cada: x.cada, nome: x.nome, qtd: x.qtd })),
      ...[...marcas.values()].map((m) => ({ ...m, cc: true })),
    ];
    const maior = casas.length > 1 ? Math.max(...casas.map((x) => x.div || 0)) : null;
    const lista = casas.map((x) => ({
      k: `${x.col},${x.lin}`, x: lugar.px(g.x + (x.col + 0.5) * g.s), b: lugar.py(g.y + (x.lin + 1) * g.s) - 3, s,
      txt: x.txt, duvida: !!x.duvida, cada: !!x.cada, cc: !!x.cc, nada: !!x.nada, pendente: !!x.pendente, raridade: x.raridade || '',
      melhor: maior != null && maior > 0 && x.div === maior,
      // menos de 1 ex: apagadinho (menos poluição com muita moeda pequena junta)
      barato: !x.cc && x.div != null && !!preco && !!preco.exPorDiv && x.div * preco.exPorDiv() < 1,
      aj: x.cc && x.aj ? { nome: x.nome || '', id: x.aj.id, total: x.aj.total, txt: x.aj.txt, filtros: x.aj.filtros } : null,
    }));
    const grade = { x: lugar.px(g.x), y: lugar.py(g.y), s, w: s * g.colunas, h: s * g.linhas };
    return { ...lugar, casas, lista, grade };
  }
  function mostrarInv(g) {
    const seg = invSeg;
    if (!seg) return;
    const { casas: _c, lista, grade, ...lugar } = layoutInv(seg.itens || [], seg.marcas, g, jogoPx());
    // o painel do overlay também mostra a lista (e o total)
    if (win && !win.isDestroyed()) win.webContents.send('inventario', { itens: (seg.itens || []).map((x) => ({ nome: x.nome, qtd: x.qtd, txt: x.txt, div: x.div, cada: x.cada })), marcas: [...seg.marcas.values()].filter((m) => !m.pendente).length, total: (seg.itens || []).reduce((a, x) => a + (x.div || 0), 0), totalTxt: preco && preco.txt ? preco.txt((seg.itens || []).reduce((a, x) => a + (x.div || 0), 0)) : '' });
    if (!lista.length) { pararInv(); return; }
    const w = janelaInv();
    const mandar = () => {
      if (w.isDestroyed()) return;
      porNoLugar(w, lugar);
      w.webContents.send('rotulos', { casas: lista, grade });
      if (!w.isVisible()) { w.showInactive(); w.setAlwaysOnTop(true, 'screen-saver'); }
    };
    if (w.webContents.isLoading()) w.webContents.once('did-finish-load', mandar); else mandar();
    const folga = g.s * 0.6;
    darVida('inv', { x: g.x - folga, y: g.y - folga, width: g.s * g.colunas + 2 * folga, height: g.s * g.linhas + 2 * folga }, 'inv', pararInv,
      (t) => (caixaDesde && t - caixaDesde < 180000 ? 'caixa' : invSeg && [...invSeg.marcas.values()].some((x) => x.pendente && t - x.em < 60000) ? 'preco' : false));
  }
  function esconderInv() {
    tirarVida('inv'); caixaDesde = 0;
    if (invWin && !invWin.isDestroyed() && invWin.isVisible()) { invWin.webContents.send('rotulos', { casas: [] }); invWin.setIgnoreMouseEvents(true, { forward: true }); invWin.hide(); }
  }

  // ---------- janela ----------
  function posInicial() {
    const area = (areaJogo ? screen.getDisplayMatching(screen.screenToDipRect(null, areaJogo)) : screen.getPrimaryDisplay()).workArea;
    let x = cfg.x, y = cfg.y;
    const ok = typeof x === 'number' && screen.getAllDisplays().some((d) => x >= d.bounds.x - 50 && x < d.bounds.x + d.bounds.width - 60 && y >= d.bounds.y - 20 && y < d.bounds.y + d.bounds.height - 60);
    if (!ok) { x = area.x + 18; y = area.y + 90; }
    return { x, y };
  }

  // O lugar da janela (as contas estão no lugar.js). São DOIS lugares guardados (26/12): o do olho (cfg.x, cfg.y), que só muda
  // quando a pessoa arrasta o olho, e o do painel aberto (cfg.painel), que só muda quando ela arrasta o painel. Recolheu, o
  // olho volta pro canto dele. Sem lugar escolhido, o painel abre no centro da tela, ou no lado que a pessoa pôs nos Ajustes
  // (cfg.lado).
  let posOlho = { dx: 0, dy: 0 }, painelAberto = false, altPagina = 300;
  const ladoPainel = () => (lugares.LADOS.includes(cfg.lado) ? cfg.lado : 'centro');
  function areaDaAncora(a) { return screen.getDisplayNearestPoint({ x: Math.round(a.x), y: Math.round(a.y) }).workArea; }
  // onde a pessoa deixou o painel; null = nunca arrastou, ou o monitor em que ele estava sumiu
  function lugarPainel() {
    const p = cfg.painel;
    if (!p || ![p.x, p.y].every((v) => typeof v === 'number' && isFinite(v))) return null;
    const y = p.pe ? p.y - 40 : p.y + 20;
    if (!screen.getAllDisplays().some(({ bounds: d }) => p.x >= d.x - 50 && p.x < d.x + d.width - 40 && y >= d.y && y < d.y + d.height)) return null;
    return { x: p.x, y: p.y, pe: !!p.pe };
  }
  // o monitor do painel (o lugar dele) ou, sem lugar escolhido, o do olho
  function areaDoPainel(p, a) { return p ? areaDaAncora({ x: p.x + 100, y: p.pe ? p.y - 40 : p.y + 20 }) : areaDaAncora(a); }
  function folga() {
    if (MODO_PRINT) { const alto = +(arg('espaco') || 1040) - 8; return { esq: 0, dir: 2000, acima: 0, abaixo: 2000, alto }; }
    const a = posInicial(), p = cfg.recolhido ? null : lugarPainel();
    return lugares.folgas(areaDoPainel(p, a), a, tamanho(), p, ladoPainel());
  }
  function mandarModo(mais) {
    if (win && !win.isDestroyed()) win.webContents.send('modo', { mover, recolhido: !!cfg.recolhido, folga: folga(), vista: vista(), ...mais });
  }
  // a aparência escolhida nos Ajustes: o fundo do painel (0,7 a 1) e menos animação
  const vista = () => ({ fundo: Math.max(0.6, Math.min(1, +cfg.fundo || 0.94)), calmo: cfg.calmo === true });
  function porJanela() {
    if (!win || win.isDestroyed()) return;
    const b = win.getBounds(), t = tamanho(), alt = Math.max(60, Math.ceil(altPagina * t));
    const mudar = (n) => { if (Math.abs(b.height - n.height) > 1 || b.width !== n.width || b.x !== n.x || b.y !== n.y) win.setBounds(n); };
    if (MODO_PRINT) { mudar({ ...b, height: Math.min(alt, 2000) }); return; }
    if (arrasto) { mudar({ ...b, height: alt }); return; }
    const a = posInicial(), p = painelAberto ? lugarPainel() : null, area = areaDoPainel(p, a);
    if (mover) { mudar({ ...b, width: Math.round(LARGURA * t), height: Math.min(alt, area.height - 8) }); return; }
    const n = lugares.janela(area, a, t, LARGURA, altPagina, posOlho, painelAberto, ladoPainel(), p);
    mudar(n);
  }
  // a pessoa arrastou (antes = onde a janela estava; não saiu do lugar, não muda nada). Arrastou o painel: guarda o lugar do
  // painel. Arrastou o olho: guarda o do olho. Um nunca muda o outro.
  function guardarLugar(antes) {
    const [x, y] = win.getPosition(), t = tamanho();
    if (antes && antes[0] === x && antes[1] === y) return;
    if (painelAberto) {
      const b = win.getBounds();
      cfg.painel = lugares.solto(screen.getDisplayMatching(b).workArea, b);
    } else { cfg.x = Math.round(x + posOlho.dx * t); cfg.y = Math.round(y + posOlho.dy * t); }
    salvarCfg();
  }

  let lugarAntes = null;
  function travar(valor) {
    mover = valor;
    if (!win) return;
    if (mover) {
      lugarAntes = win.getPosition();
      win.setIgnoreMouseEvents(false);
      win.setFocusable(true);
    } else {
      win.setIgnoreMouseEvents(true, { forward: true });
      win.setFocusable(false);
      guardarLugar(lugarAntes);
    }
    mandarModo();
    atualizarAtalhos();
    if (!mover) mostrarAte = Date.now() + 8000;
    aplicarVisibilidade();
    montarMenu();
  }

  // ---------- atalhos: só com o jogo na frente ----------
  // Ctrl+Shift+C, Ctrl+Shift+O... são usados por navegador e editor: fora do jogo eles continuam sendo deles.
  let frenteJogo = null, atalhos = null, atalhosLigados = false; // null = ainda não se sabe (ficam ligados)
  function atualizarAtalhos() {
    if (!atalhos || MODO_PRINT) return;
    const quer = !(tecWin && !tecWin.isDestroyed()) && (mover || frenteJogo !== false); // escolhendo tecla nova: as antigas ficam soltas
    if (quer === atalhosLigados) return;
    atalhosLigados = quer;
    if (!quer) { globalShortcut.unregisterAll(); return; }
    const uso = teclas.emUso(cfg.teclas);
    for (const [id, f] of Object.entries(atalhos)) { try { if (uso[id]) globalShortcut.register(uso[id], () => { if (preso()) verTrava(); else f(); }); } catch {} }
  }
  // o Windows repete o atalho enquanto a tecla fica segurada. Segurar é UM aperto: as teclas que leem a tela só valem de
  // novo depois de 1,1 s sem repetição (a espera mais longa do Windows antes de repetir é 1 s)
  function umaPorAperto(f) {
    let ultimo = 0;
    return () => { const t = Date.now(), seguida = t - ultimo < 1100; ultimo = t; if (!seguida) f(); };
  }

  // ---------- trocar as teclas ----------
  let tecWin = null;
  const carasTeclas = () => Object.fromEntries(Object.entries(teclas.emUso(cfg.teclas)).map(([id, t]) => [id, t ? teclas.cara(t) : 'sem tecla']));
  function listaTeclas() {
    const uso = teclas.emUso(cfg.teclas);
    return { acoes: teclas.ACOES.map((a) => ({ id: a.id, nome: a.nome, sobre: a.sobre, cara: uso[a.id] ? teclas.cara(uso[a.id]) : '' })) };
  }
  function abrirTeclas() {
    if (MODO_PRINT) return;
    if (tecWin && !tecWin.isDestroyed()) { tecWin.show(); tecWin.focus(); return; }
    const c = noMeio(500, 684);
    tecWin = new BrowserWindow({
      x: c.x, y: c.y, width: c.width, height: c.height, frame: false, resizable: false, maximizable: false, fullscreenable: false,
      show: false, backgroundColor: '#161314', icon: ICONE, title: T('Olho de Gato: teclas de atalho'),
      webPreferences: { ...PREF_ROTULOS, partition: 'teclas' },
    });
    encolher(tecWin, c.zoom);
    tecWin.setAlwaysOnTop(true, 'screen-saver');
    tecWin.on('closed', () => { tecWin = null; atualizarAtalhos(); });
    tecWin.once('ready-to-show', () => { if (tecWin) { tecWin.show(); tecWin.focus(); } });
    tecWin.loadFile(path.join(__dirname, 'teclas.html'));
    atualizarAtalhos();
  }

  // ---------- ajustes: tudo o que dá pra escolher, numa janela só ----------
  let ajuWin = null;
  function abrirAjustes() {
    if (MODO_PRINT) return;
    if (ajuWin && !ajuWin.isDestroyed()) { ajuWin.show(); ajuWin.focus(); return; }
    const c = noMeio(560, 610);
    ajuWin = new BrowserWindow({
      x: c.x, y: c.y, width: c.width, height: c.height, frame: false, resizable: false, maximizable: false, fullscreenable: false,
      show: false, backgroundColor: '#161314', icon: ICONE, title: T('Olho de Gato: ajustes'),
      webPreferences: { ...PREF_ROTULOS, partition: 'ajustes' },
    });
    encolher(ajuWin, c.zoom);
    ajuWin.setAlwaysOnTop(true, 'screen-saver');
    ajuWin.on('closed', () => { ajuWin = null; });
    ajuWin.once('ready-to-show', () => { if (ajuWin) { ajuWin.show(); ajuWin.focus(); } });
    ajuWin.loadFile(path.join(__dirname, 'ajustes.html'));
  }
  function meusAjustes() {
    const auto = !preco || !preco.ligaFixa();
    return {
      versao: VERSAO, idioma: idioma.modo(), tamanho: tamanho(), ...vista(), moeda: preco ? preco.moeda() : null, precos: cfg.precos !== false, lerLog: leLog(), lado: ladoPainel(),
      liga: auto ? null : preco.liga(), ligaAuto: auto && preco ? preco.liga() || '' : '', ligas,
      log: LOG ? path.dirname(LOG) : '', perigos: (Array.isArray(cfg.perigos) ? cfg.perigos : []).length, foraDoCanto: typeof cfg.x === 'number', solto: !!cfg.painel, teclas: carasTeclas(),
    };
  }
  async function ajustar(campo, v) {
    if (campo === 'tamanho' && [0.85, 1, 1.25, 1.5].includes(+v)) trocarTamanho(+v);
    else if (campo === 'fundo' && isFinite(+v)) { cfg.fundo = Math.max(0.6, Math.min(1, +v)); salvarCfg(); mandarModo(); }
    else if (campo === 'calmo') { cfg.calmo = !!v; salvarCfg(); mandarModo(); }
    else if (campo === 'idioma') trocarIdioma(v);
    else if (campo === 'moeda' && [null, 'divine', 'chaos', 'exalted'].includes(v)) trocarMoeda(v);
    else if (campo === 'liga') await trocarLiga(ligas.includes(v) ? v : null);
    else if (campo === 'precos') { cfg.precos = !!v; salvarCfg(); montarMenu(); if (win && !win.isDestroyed()) win.webContents.send('precos-ligado', cfg.precos); }
    else if (campo === 'lerLog') { cfg.lerLog = !!v; salvarCfg(); lerInicio(); mandarDiario(); enviar('area'); }
    else if (campo === 'lado' && lugares.LADOS.includes(v)) trocarLado(v);
    else if (campo === 'fechados') { cfg.fechados = (Array.isArray(v) ? v : []).filter((x) => /^[a-z]{3,12}$/.test(x)).slice(0, 20); salvarCfg(); }
    else if (campo === 'perigos') { cfg.perigos = []; salvarCfg(); mandarPerigos(); }
    else if (campo === 'canto') voltarProCanto();
    else if (campo === 'log') await escolherLog(ajuWin);
    return meusAjustes();
  }
  // os mods de mapa que VOCÊ marcou como perigosos (clicando neles no painel). Só o texto do mod, sem número
  function mandarPerigos() { if (win && !win.isDestroyed()) win.webContents.send('perigos', cfg.perigos || []); }
  function marcarPerigo(k, sim) {
    k = String(k || '').slice(0, 200); if (!k) return;
    const l = (Array.isArray(cfg.perigos) ? cfg.perigos : []).filter((x) => x !== k);
    if (sim) l.push(k);
    cfg.perigos = l.slice(-120); salvarCfg(); mandarPerigos();
  }

  // ---------- buscas salvas (regex da caixa de procurar do baú e da loja) ----------
  // Um clique numa busca, no olho = o texto entra UMA vez na caixa de procurar do jogo (pedido do Buzi, 26/12). Só o clique
  // chega em usarBusca: nenhuma tecla de atalho, nenhum relógio. A área de transferência é só ESCRITA aqui, nunca lida: o
  // texto fica copiado, e serve de reserva (Ctrl+V na mão) se o jogo não aceitar.
  const minhasBuscas = () => ({ lista: buscasMod.arrumar(cfg.buscas), limite: buscasMod.LIMITE, maximo: buscasMod.MAXIMO });
  function mandarBuscas() { if (win && !win.isDestroyed()) win.webContents.send('buscas', buscasMod.prontas(cfg.buscas)); }
  let buscaWin = null;
  function abrirBuscas() {
    if (MODO_PRINT) return;
    if (buscaWin && !buscaWin.isDestroyed()) { buscaWin.show(); buscaWin.focus(); return; }
    const c = noMeio(660, 620);
    buscaWin = new BrowserWindow({
      x: c.x, y: c.y, width: c.width, height: c.height, frame: false, resizable: false, maximizable: false, fullscreenable: false,
      show: false, backgroundColor: '#161314', icon: ICONE, title: T('Olho de Gato: buscas salvas'),
      webPreferences: { ...PREF_ROTULOS, partition: 'buscas' },
    });
    encolher(buscaWin, c.zoom);
    buscaWin.setAlwaysOnTop(true, 'screen-saver');
    buscaWin.on('closed', () => { buscaWin = null; });
    buscaWin.once('ready-to-show', () => { if (buscaWin) { buscaWin.show(); buscaWin.focus(); } });
    buscaWin.loadFile(path.join(__dirname, 'buscas.html'));
  }
  // o ajudante que aperta as teclas: abre quando o menu do olho abre (já fica pronto pro clique) e fecha 3 min depois
  let tecProc = null, tecPronto = false, tecEspera = null, tecFim = null;
  function ligarTeclar() {
    if (MODO_PRINT || AMB.OLHO_SEM_TECLA || process.platform !== 'win32') return;
    clearTimeout(tecFim); tecFim = setTimeout(desligarTeclar, 3 * 60000);
    if (tecProc) return;
    const p = spawn(POWERSHELL, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'teclar.ps1')], { windowsHide: true });
    tecProc = p; tecPronto = false;
    let buf = '';
    p.stdout.on('data', (d) => {
      buf += d.toString('utf8');
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (/^pronto/.test(l)) { tecPronto = true; continue; }
        if (l && tecEspera) { const f = tecEspera; tecEspera = null; f(l); }
      }
    });
    p.stdin.on('error', () => {});
    p.on('error', () => {});
    p.on('exit', () => { if (tecProc === p) { tecProc = null; tecPronto = false; if (tecEspera) { const f = tecEspera; tecEspera = null; f('caiu'); } } });
  }
  function desligarTeclar() {
    clearTimeout(tecFim);
    const p = tecProc; tecProc = null; tecPronto = false;
    if (p) { try { p.stdin.end('sair\n'); } catch {} setTimeout(() => { try { p.kill(); } catch {} }, 1500); }
  }
  let buscando = false;
  async function usarBusca(id) {
    const b = buscasMod.achar(cfg.buscas, id);
    if (!b || buscando || preso()) return;
    buscando = true;
    let r = 'caiu';
    try {
      clipboard.writeText(b.texto);
      if (AMB.OLHO_SEM_TECLA) r = 'ok'; // teste: nunca aperta tecla
      else {
        ligarTeclar();
        const ini = Date.now();
        while (tecProc && !tecPronto && Date.now() - ini < 8000) await dormir(50);
        if (tecProc && tecPronto) {
          r = await new Promise((ok) => {
            const t = setTimeout(() => { tecEspera = null; ok('demorou'); }, 4000);
            tecEspera = (x) => { clearTimeout(t); ok(x); };
            try { tecProc.stdin.write('buscar\n'); } catch { clearTimeout(t); tecEspera = null; ok('caiu'); }
          });
        }
      }
    } catch {} finally { buscando = false; }
    dbg2(`busca salva: ${r}`);
    if (win && !win.isDestroyed()) win.webContents.send('busca-feita', { r, nome: b.nome });
  }

  // ---------- "é o que eu uso": os números do que você tem equipado, pra comparar com o item do próximo Ctrl+C ----------
  function meusItens() {
    const out = {};
    for (const [k, f] of Object.entries(cfg.equipados && typeof cfg.equipados === 'object' ? cfg.equipados : {})) { const l = fichas.limpar(f); if (l && l.classe === k) out[k] = l; }
    return out;
  }
  function equipar(classe, f) {
    const todos = meusItens(), l = fichas.limpar(f);
    if (l) todos[l.classe] = l; else delete todos[String(classe || '')];
    cfg.equipados = todos; salvarCfg();
    return todos;
  }

  // id '*' = todas de volta ao padrão
  function trocarTecla(id, nova) {
    if (id === '*') delete cfg.teclas;
    else {
      const r = teclas.podeTrocar(cfg.teclas, id, nova);
      if (r.erro) return r;
      let livre = false;
      try { livre = globalShortcut.register(r.tecla, () => {}); if (livre) globalShortcut.unregister(r.tecla); } catch {}
      if (!livre) return { erro: `outro programa do seu PC já usa ${teclas.cara(r.tecla)}` };
      cfg.teclas = { ...teclas.emUso(cfg.teclas), [id]: r.tecla };
    }
    salvarCfg(); montarMenu();
    if (win && !win.isDestroyed()) win.webContents.send('teclas', carasTeclas());
    return listaTeclas();
  }

  // ---------- tamanho do painel ----------
  function aplicarTamanho() {
    if (!win || win.isDestroyed()) return;
    win.webContents.setZoomFactor(tamanho());
    porJanela();
  }
  function trocarTamanho(v) {
    cfg.tamanho = v; salvarCfg(); aplicarTamanho();
    mandarModo();
    montarMenu();
  }

  // ---------- liga do trade ----------
  let ligas = [];
  async function carregarLigas() {
    try { await preco.acharLiga(); ligas = await preco.ligas(); } catch {}
    montarMenu();
  }
  async function trocarLiga(l) {
    if (l) cfg.liga = l; else delete cfg.liga;
    salvarCfg();
    pararTudo();
    preco.trocarLiga(l);
    await carregarLigas();
    win.webContents.reload(); // a tabela e o histórico eram da outra liga
  }

  // a moeda dos preços (menu do olho): null = automática. O que já está escrito no painel era na outra moeda: recarrega
  function trocarMoeda(m) {
    if (m) cfg.moeda = m; else delete cfg.moeda;
    salvarCfg();
    pararTudo();
    preco.usarMoeda(m);
    win.webContents.reload();
  }

  // ---------- versão nova ----------
  // Pergunta ao GitHub qual é a última versão. Tem uma mais nova? Ele baixa sozinho, quieto, com tudo funcionando. Só
  // quando o arquivo já está aqui e conferido aparece o cartão "Reabrir agora", e o Olho de Gato fica trancado (sem painel,
  // sem teclas, sem preço) até reabrir. Pra não atrapalhar ninguém no meio de uma luta, só baixa e só tranca quando o
  // programa abre, quando o jogo abre ou com o jogo fechado; com o jogo rolando, no máximo avisa que já está pronta.
  // Não conseguiu baixar sozinho: o cartão vem com o botão "Atualizar agora", que baixa e mostra o que deu errado.
  // Não conseguiu perguntar (sem internet, GitHub fora do ar) ou a versão nova veio incompleta: não tranca.
  const VERSOES_EM = AMB.OLHO_VERSOES || VERSOES;
  const VE_VERSAO = !MODO_PRINT && (app.isPackaged || !!AMB.OLHO_VERSOES);
  const PASTA_ATU = path.join(DADOS, 'atualizacao');
  let nova = null, trancado = false, baixando = false, atuWin = null;
  let atuFase = { fase: 'pronto' }; // o que o cartão está mostrando
  let tarefa = null, andou = 0; // o download em andamento (um por vez) e quanto dele já veio
  let pronta = null, falhas = 0, avisada = ''; // versão já baixada e conferida; vezes que não deu pra baixar sozinho; último aviso
  const livre = () => jogoAberto !== true || Date.now() - momento < 45000; // não tem luta pra atrapalhar
  let momento = Date.now(), ultimaVez = 0; // hora em que o programa (ou o jogo) abriu; última pergunta que deu certo
  function jogoAbriu() {
    momento = Date.now();
    if (VE_VERSAO && Date.now() - ultimaVez > 600000) verVersao();
    else preparar();
  }
  async function verVersao() { // true = o GitHub respondeu
    if (baixando || tarefa) return true;
    let j;
    try {
      const r = await net.fetch(VERSOES_EM, { headers: { 'User-Agent': 'OlhoDeGato', Accept: 'application/vnd.github+json' }, cache: 'no-store' });
      if (!r.ok) return false;
      j = await r.json();
    } catch { return false; }
    ultimaVez = Date.now();
    const n = atualizador.lerVersao(j, { atual: VERSAO, portatil: !!PORTATIL, base: AMB.OLHO_BAIXAR || atualizador.BASE });
    if (baixando || tarefa) return true;
    if (!n) { desistir(); return true; }
    const antes = nova;
    nova = n;
    if (!antes || antes.versao !== n.versao) falhas = 0;
    if (antes && antes.versao !== n.versao) mudarFase({ fase: 'pronto' }); // saiu outra por cima da que esperava
    montarMenu();
    if (n.arquivo) preparar(); else if (!trancado) avisarVersao('', 'Pra atualizar: botão direito no olho perto do relógio.', 25000);
    return true;
  }
  // baixa e confere, uma vez só: o download quieto e o botão do cartão usam o mesmo. Já está aqui inteiro? Não baixa de novo.
  function pegarNova() {
    if (tarefa) return tarefa;
    const n = nova, destino = path.join(PASTA_ATU, n.arquivo.nome);
    let ultimo = 0;
    andou = 0;
    tarefa = (async () => {
      if (!await atualizador.confere(destino, n.arquivo)) {
        pronta = null;
        await atualizador.baixar({ fetch: (u, o) => net.fetch(u, o), arquivo: n.arquivo, destino,
          aoAndar: (feito, total) => { andou = feito; const t = Date.now(); if (baixando && (t - ultimo > 150 || feito === total)) { ultimo = t; mudarFase({ fase: 'baixando', feito, total }); } } });
      }
      pronta = n.versao;
      if (cfg.baixada !== n.versao) { cfg.baixada = n.versao; salvarCfg(); }
      montarMenu();
      return destino;
    })().finally(() => { tarefa = null; });
    return tarefa;
  }
  // deixa a versão nova pronta sem ninguém esperar, e então pede pra reabrir
  async function preparar() {
    const n = nova;
    if (!n || !n.arquivo || baixando || tarefa) return;
    if (pronta !== n.versao && falhas < 2) {
      if (!livre()) return; // jogando: não gasta a internet do jogo. Quando ele fechar, baixa
      try { await pegarNova(); } catch { falhas++; if (!baixando) setTimeout(preparar, falhas < 2 ? 60000 : 0); return; }
      if (baixando || saindo) return;
    }
    const jaTem = pronta === n.versao;
    if (jaTem && atuFase.fase !== 'erro') mudarFase({ fase: 'baixada' });
    if (livre()) trancar();
    else if (jaTem) avisarVersao('Ela já está baixada.', 'Quando fechar o jogo, é só reabrir o Olho de Gato.', 15000);
    else avisarVersao('', 'Pra atualizar: botão direito no olho perto do relógio.', 25000);
  }
  function avisarVersao(meio, fim, ms) { // uma vez por versão e por assunto
    const chave = `${nova.versao} ${fim}`;
    if (avisada === chave) return;
    avisada = chave;
    mostrarAte = Math.max(mostrarAte, Date.now() + 30000);
    aplicarVisibilidade();
    avisar([T(`Saiu a versão ${nova.versao} do Olho de Gato.`), nova.motivo.replace(/([^.!?…])$/, '$1.'), T(meio), T(fim)].filter(Boolean).join(' '), ms);
  }
  // a versão nova saiu do ar (retirada por algum problema): quem ainda não atualizou não atualiza mais pra ela
  function desistir() {
    if (!nova && !cfg.baixada) return;
    nova = null; pronta = null; atuFase = { fase: 'pronto' };
    if (cfg.baixada) { delete cfg.baixada; salvarCfg(); }
    atualizador.limparSobras([path.join(PASTA_ATU, PORTATIL ? atualizador.NOMES.portatil : atualizador.NOMES.instalado)]);
    if (trancado) { trancado = false; if (atuWin && !atuWin.isDestroyed()) atuWin.destroy(); atuWin = null; if (semAceite()) verTermos(); }
    aplicarVisibilidade();
    montarMenu();
  }
  async function primeiraVersao() { // logo ao abrir; sem internet, tenta mais algumas vezes
    for (const s of [0, 5, 20, 60, 300]) { await new Promise((r) => setTimeout(r, s * 1000)); if (saindo || await verVersao()) return; }
  }
  // ---------- termos de uso ----------
  // Na primeira vez (e quando os termos mudam), o programa só funciona depois do "Li e aceito". Com versão nova pra
  // instalar, ela vem antes: o aceite aparece na versão que a pessoa vai usar.
  let termosWin = null, recado = null; // recado = o aviso que esperou o aceite pra aparecer
  const semAceite = () => !MODO_PRINT && cfg.termos !== TERMOS;
  const preso = () => trancado || semAceite();
  function verTrava() { if (trancado) verAtualizar(); else verTermos(); }
  function verTermos() {
    if (!semAceite() || trancado) return;
    if (termosWin && !termosWin.isDestroyed()) { mostrarCartao(termosWin); return; }
    termosWin = abrirCartao({ pagina: 'termos.html', titulo: 'Olho de Gato: termos de uso', larg: 640, alt: 812, aoFechar: (w) => { if (termosWin === w) termosWin = null; } });
  }
  function fecharTermos() { if (termosWin && !termosWin.isDestroyed()) termosWin.destroy(); termosWin = null; }
  function aceitarTermos() {
    if (!semAceite()) return;
    cfg.termos = TERMOS; cfg.termosEm = new Date().toISOString(); salvarCfg();
    fecharTermos();
    visivel = true;
    mostrarAte = Math.max(mostrarAte, Date.now() + 90000); // com o jogo fechado, dá tempo de ler as boas-vindas
    aplicarVisibilidade();
    montarMenu();
    if (recado) { avisar(...recado); recado = null; }
  }

  function trancar() {
    if (!nova || !nova.arquivo) return;
    if (!trancado) {
      trancado = true;
      if (mover) travar(false);
      pararTudo();
      for (const w of [tecWin, buscaWin, ajuWin]) if (w && !w.isDestroyed()) w.close();
      fecharTermos();
      aplicarVisibilidade();
      montarMenu();
    }
    verAtualizar();
  }
  const atuDados = () => ({ versao: nova ? nova.versao : '', motivo: nova ? nova.motivo : '', tamanho: nova && nova.arquivo ? nova.arquivo.tamanho : 0, ...atuFase });
  function mudarFase(f) { atuFase = f; if (atuWin && !atuWin.isDestroyed()) atuWin.webContents.send('atualizar', atuDados()); }
  function verAtualizar() {
    if (MODO_PRINT) return;
    if (atuWin && !atuWin.isDestroyed()) { mostrarCartao(atuWin); return; }
    atuWin = abrirCartao({ pagina: 'atualizar.html', titulo: 'Olho de Gato: versão nova', larg: 600, alt: 440, aoFechar: (w) => { if (atuWin === w) atuWin = null; } });
  }
  // um link clicado numa janela do programa: ela deixa o navegador passar na frente, e volta pra cima quando a pessoa clica nela
  function abrirFora(e, url) {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w && !w.isDestroyed()) { w.setAlwaysOnTop(false); w.once('focus', () => { if (!w.isDestroyed()) w.setAlwaysOnTop(true, 'screen-saver'); }); }
    shell.openExternal(url).catch(() => {});
  }
  // os dois cartões que trancam o programa (versão nova e termos): no meio do monitor do jogo, ou do principal com o jogo fechado
  function mostrarCartao(w) { if (w.isDestroyed()) return; if (w.isMinimized()) w.restore(); w.showInactive(); w.setAlwaysOnTop(true, 'screen-saver'); }
  // tela pequena (ou com o Windows ampliado): a janela de tamanho fixo encolhe inteira, em vez de sair cortada
  function encolher(w, zoom) { if (zoom < 1) w.webContents.on('dom-ready', () => { w.webContents.insertCSS(`html { zoom: ${zoom}; }`).catch(() => {}); }); }
  // o tamanho e o lugar de uma janela do programa: no meio do monitor do jogo (ou do principal, com ele fechado)
  function noMeio(larg, alt) {
    const d = (jogoAberto && areaJogo ? screen.getDisplayMatching(screen.screenToDipRect(null, areaJogo)) : screen.getPrimaryDisplay()).workArea;
    const c = lugares.caber(d, larg, alt);
    return { ...c, x: Math.round(d.x + (d.width - c.width) / 2), y: Math.round(d.y + Math.max(4, (d.height - c.height) * 0.4)) };
  }
  function abrirCartao({ pagina, titulo, larg: largN, alt: altN, aoFechar }) {
    const { zoom, width: larg, height: alt, x, y } = noMeio(largN, altN);
    const w = new BrowserWindow({
      x, y, width: larg, height: alt,
      frame: false, transparent: true, resizable: false, maximizable: false, fullscreenable: false, alwaysOnTop: true,
      hasShadow: false, show: false, backgroundColor: '#00000000', icon: ICONE, title: T(titulo),
      webPreferences: { ...PREF_ROTULOS, partition: 'atualizar', backgroundThrottling: false },
    });
    encolher(w, zoom);
    w.setAlwaysOnTop(true, 'screen-saver');
    w.on('closed', () => aoFechar(w));
    w.once('ready-to-show', () => mostrarCartao(w));
    w.loadFile(path.join(__dirname, pagina));
    return w;
  }
  async function atualizarAgora() {
    if (baixando || !nova || !nova.arquivo) return;
    baixando = true;
    const n = nova;
    try {
      mudarFase(pronta === n.versao ? { fase: 'instalando' } : { fase: 'baixando', feito: tarefa ? andou : 0, total: n.arquivo.tamanho });
      let destino = await pegarNova(); // já baixada: só confere de novo
      mudarFase({ fase: 'instalando' });
      if (PORTATIL) destino = await atualizador.copiar(destino, atualizador.nomeProvisorio(PORTATIL), n.arquivo);
      await new Promise((r) => setTimeout(r, 1200)); // dá tempo de ler
      cfg.atualizando = n.versao;
      if (PORTATIL && !atualizador.ehProvisorio(PORTATIL)) cfg.portatil = path.basename(PORTATIL); // o nome que a pessoa usa
      salvarCfg();
      // instalador: em silêncio, por cima da versão antiga, e abre o programa de novo no fim. Portátil: só abre a versão nova.
      if (PORTATIL) app.releaseSingleInstanceLock();
      await atualizador.abrirSolto(destino, PORTATIL ? [] : ['--updated', '/S', '--force-run']);
      app.quit();
    } catch (e) {
      baixando = false;
      app.requestSingleInstanceLock();
      if (cfg.atualizando) { delete cfg.atualizando; salvarCfg(); }
      mudarFase({ fase: 'erro', erro: e && e.nosso ? e.message : 'aconteceu um erro inesperado.' });
      verAtualizar();
    }
  }
  // ao abrir: diz se a atualização deu certo e apaga o que ela deixou
  function depoisDeAtualizar() {
    const para = cfg.atualizando;
    if (para) {
      delete cfg.atualizando; salvarCfg();
      if (atualizador.maior(para, VERSAO)) atuFase = { fase: 'erro', erro: 'a instalação não terminou.' };
      else { const a = [`Pronto: Olho de Gato atualizado para a versão ${VERSAO}.`, 12000]; if (semAceite()) recado = a; else avisar(...a); }
    }
    // portátil recém-atualizado: fica no lugar do arquivo de sempre assim que o antigo fechar
    const trocar = (vez) => {
      if (saindo || baixando) return;
      if (!atualizador.porNoLugar(PORTATIL, path.join(path.dirname(PORTATIL), path.basename(cfg.portatil || atualizador.NOMES.portatil))) && vez < 20) setTimeout(() => trocar(vez + 1), 5000);
    };
    if (PORTATIL && atualizador.ehProvisorio(PORTATIL)) setTimeout(() => trocar(1), 6000);
    if (cfg.baixada && !atualizador.maior(cfg.baixada, VERSAO)) { delete cfg.baixada; salvarCfg(); }
    const sobras = Object.values(atualizador.NOMES).flatMap((x) => [path.join(PASTA_ATU, x), path.join(PASTA_ATU, `${x}.parte`)]);
    if (PORTATIL) for (const p of atualizador.PROVISORIOS) if (p !== path.basename(PORTATIL)) sobras.push(path.join(path.dirname(PORTATIL), p));
    // a versão que já está baixada e esperando pra abrir não é sobra
    const limpar = (vez) => { if (!baixando && !tarefa && !cfg.baixada && !atualizador.limparSobras(sobras) && vez < 5) setTimeout(() => limpar(vez + 1), 30000); };
    setTimeout(() => limpar(1), 10000); // o instalador ainda pode estar fechando
  }

  function alternarVisivel() {
    if (!win) return;
    if (preso()) { verTrava(); return; }
    visivel = !visivel;
    if (visivel) mostrarAte = Date.now() + 30000;
    aplicarVisibilidade();
    montarMenu();
  }

  function alternarRecolhido(v) {
    cfg.recolhido = typeof v === 'boolean' ? v : !cfg.recolhido; salvarCfg();
    mandarModo();
    montarMenu();
  }

  // Aberto pelo preço, com o olho recolhido ("ver os mods"): tirou o mouse do painel pra clicar no jogo, ele volta sozinho
  // pro ícone (pedido dos comentários, 23/12). O clique não é olhado nem "comido": só a posição do mouse conta.
  let visita = null; // { t, dentro, desde }
  function fimVisita() { if (visita) { clearInterval(visita.t); visita = null; } }
  function comecarVisita() {
    fimVisita();
    const v = visita = { dentro: false, desde: Date.now(), espera: 0 };
    v.t = setInterval(() => {
      if (!win || win.isDestroyed() || cfg.recolhido || mover) { fimVisita(); return; }
      const b = aVista(), p = screen.getCursorScreenPoint(), t = Date.now();
      const sobre = p.x >= b.x - 10 && p.x < b.x + b.width + 10 && p.y >= b.y - 10 && p.y < b.y + b.height + 10;
      if (sobre) v.dentro = true;
      if (sobre || arrasto) { v.desde = t; return; }
      if (v.espera) { v.desde = t; v.dentro = false; return; } // buscando de novo: espera o preço chegar e dá tempo de ler
      if (t - v.desde >= (v.dentro ? 1200 : 7000)) { fimVisita(); alternarRecolhido(true); }
    }, 200);
  }

  // arrastar pelo topo do painel (ou pela bolinha do olho): a janela segue o mouse até soltar
  let arrasto = null;
  function pararArrasto() {
    if (!arrasto) return;
    const antes = arrasto.antes;
    clearInterval(arrasto.t); arrasto = null;
    if (!win || win.isDestroyed()) return;
    guardarLugar(antes);
    mandarModo();
  }

  // as três funções do painel: "Atos" (campanha), "Mapas" (diário do endgame) e "Preços" (price check)
  function trocarAba(a) {
    cfg.aba = ['mapas', 'precos'].includes(a) ? a : 'atos';
    if (cfg.recolhido) cfg.recolhido = false;
    salvarCfg();
    mandarModo({ aba: cfg.aba });
    montarMenu();
  }

  // ---------- o idioma ----------
  const IDIOMAS = [['Híbrido', 'misto'], ['Português', 'pt'], ['English', 'en']];
  async function trocarIdioma(m) {
    if (!idioma.MODOS.includes(m)) return;
    cfg.idioma = m; salvarCfg(); idioma.definir(m); montarMenu();
    if (tray) tray.setToolTip(T('Olho de Gato (PoE2)'));
    const mandar = (dados) => { for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('idioma', { modo: m, ...dados }); };
    mandar();
    if (m !== 'pt') return;
    const d = await nomesPt(); // os nomes do jogo em português chegam depois: a troca não espera a internet
    if (d && idioma.modo() === 'pt') mandar(d);
  }
  const nomesPt = () => (preco ? preco.nomesPt().catch(() => null) : null);

  // o olho volta pro canto dele e o painel, pro lugar escolhido nos Ajustes
  function voltarProCanto() { delete cfg.x; delete cfg.y; delete cfg.painel; salvarCfg(); aplicarVisibilidade(); mandarModo(); }
  // esquerda, centro ou direita: escolheu de novo, esquece onde o painel tinha sido solto
  function trocarLado(v) { cfg.lado = v; delete cfg.painel; salvarCfg(); mandarModo(); montarMenu(); }

  async function escolherLog(dona) { // sem travar: com a versão "Sync", o programa inteiro parava enquanto a caixa ficava aberta
    const { filePaths: r } = await dialog.showOpenDialog(...(dona && dona.isDestroyed && !dona.isDestroyed() ? [dona] : []), {
      title: T('Onde está o Client.txt do Path of Exile 2? (pasta do jogo > logs)'),
      filters: [{ name: 'Client.txt', extensions: ['txt'] }],
      properties: ['openFile'],
    });
    if (r && r[0]) { cfg.logPath = r[0]; delete cfg.lerLog; salvarCfg(); lerInicio(); enviar('area'); }
  }

  // o menu da bandeja é escrito em português; aqui cada linha vai pro idioma escolhido
  const linhaDoMenu = (i) => ({ ...i, ...(i.label ? { label: T(i.label) } : {}), ...(i.submenu ? { submenu: i.submenu.map(linhaDoMenu) } : {}) });
  const menuDe = (linhas) => Menu.buildFromTemplate(linhas.map(linhaDoMenu));
  function montarMenu() {
    if (!tray) return;
    const daVersao = !nova ? [] : nova.arquivo ? [{ label: pronta === nova.versao ? `Reabrir na versão nova (${nova.versao})` : `Atualizar agora (${nova.versao})`, click: () => { trancar(); atualizarAgora(); } }] : [{ label: `Baixar a versão nova (${nova.versao})…`, click: () => shell.openExternal(PAGINA) }];
    if (trancado) {
      tray.setContextMenu(menuDe([
        ...daVersao,
        { label: 'Baixar pela página…', click: () => shell.openExternal(PAGINA) },
        { type: 'separator' },
        { label: `Olho de Gato ${VERSAO}`, enabled: false },
        { label: 'Fechar o Olho de Gato', click: () => app.quit() },
      ]));
      return;
    }
    if (semAceite()) {
      tray.setContextMenu(menuDe([
        { label: 'Ver os termos de uso', click: verTermos },
        { label: `Olho de Gato ${VERSAO}`, enabled: false },
        { type: 'separator' },
        { label: 'Fechar o Olho de Gato', click: () => app.quit() },
      ]));
      return;
    }
    const tc = carasTeclas(), tam = tamanho(), auto = !preco || !preco.ligaFixa();
    tray.setContextMenu(menuDe([
      ...daVersao, ...(daVersao.length ? [{ type: 'separator' }] : []),
      { label: visivel ? `Esconder  (${tc.mostrar})` : `Mostrar  (${tc.mostrar})`, click: alternarVisivel },
      { label: mover ? `Travar no lugar  (${tc.mover})` : `Mover a janela  (${tc.mover})`, click: () => travar(!mover) },
      { label: `${cfg.recolhido ? 'Abrir o painel' : 'Recolher no olho'}  (${tc.painel})`, click: () => alternarRecolhido() },
      { label: 'Price check (Ctrl+C em cima do item)', type: 'checkbox', checked: cfg.precos !== false, click: (i) => ajustar('precos', i.checked) },
      { label: 'Mostrar a aba', submenu: [['Atos', 'atos'], ['Mapas', 'mapas'], ['Preços', 'precos']].map(([label, a]) => ({ label, type: 'radio', checked: (cfg.aba || 'atos') === a, click: () => trocarAba(a) })) },
      { type: 'separator' },
      { label: `No jogo, ${tc.precos}: preços da Expedição, do Ritual e do inventário`, enabled: false },
      { label: `No jogo, ${tc.missoes}: ler as missões`, enabled: false },
      { label: 'Ajustes…', click: abrirAjustes },
      { label: 'Buscas salvas (regex)…', click: abrirBuscas },
      { label: 'Trocar as teclas de atalho…', click: abrirTeclas },
      { label: 'Ver o que mudou', click: comecarNovidade },
      { label: 'Ler os termos completos', click: () => shell.openExternal(TERMOS_EM) },
      { type: 'separator' },
      { label: idioma.modo() === 'en' ? 'Language' : 'Idioma / Language', submenu: IDIOMAS.map(([label, m]) => ({ label, type: 'radio', checked: idioma.modo() === m, click: () => trocarIdioma(m) })) },
      { label: 'O painel abre', submenu: [['Na esquerda', 'esq'], ['No centro', 'centro'], ['Na direita', 'dir']].map(([label, v]) => ({ label, type: 'radio', checked: ladoPainel() === v, click: () => trocarLado(v) })) },
      { label: 'Tamanho do painel', submenu: [['Pequeno', 0.85], ['Normal', 1], ['Grande', 1.25], ['Muito grande', 1.5]].map(([label, v]) => ({ label, type: 'radio', checked: Math.abs(tam - v) < 0.01, click: () => trocarTamanho(v) })) },
      { label: 'Moeda dos preços', submenu: [['Automática (divine e exalted)', null], ['Divine', 'divine'], ['Chaos', 'chaos'], ['Exalted', 'exalted']].map(([label, m]) => (
        { label, type: 'radio', checked: (preco ? preco.moeda() : null) === m, click: () => trocarMoeda(m) })) },
      { label: 'Liga do trade', submenu: [
        { label: `Automática${auto && preco && preco.liga() ? ` (${preco.liga()})` : ''}`, type: 'radio', checked: auto, click: () => trocarLiga(null) },
        ...ligas.map((l) => ({ label: l.replace(/&/g, '&&'), type: 'radio', checked: !auto && preco.liga() === l, click: () => trocarLiga(l) })),
      ] },
      { label: 'Escolher o Client.txt do jogo…', click: () => escolherLog() },
      { label: 'Voltar o olho pro canto', click: voltarProCanto },
      { type: 'separator' },
      { label: `Olho de Gato ${VERSAO}`, enabled: false },
      { label: 'Fechar o Olho de Gato', click: () => app.quit() },
    ]));
  }

  app.whenReady().then(() => {
    if (process.platform === 'win32') app.setAppUserModelId('buzi.olhodegato');
    // as páginas do programa são arquivos dele mesmo: não navegam pra lugar nenhum, não abrem janela e não pedem
    // câmera, microfone ou localização
    app.on('web-contents-created', (_e, c) => {
      c.on('will-navigate', (e) => e.preventDefault());
      c.on('will-attach-webview', (e) => e.preventDefault());
      c.setWindowOpenHandler(() => ({ action: 'deny' }));
    });
    for (const x of [session.defaultSession, session.fromPartition('rotulos')]) x.setPermissionRequestHandler((_c, _p, f) => f(false));
    // preços: pela rede do próprio Electron (net.fetch); o que é do site de trade (lista de mods e bases) fica na pasta cache
    preco = precoMod.criar({
      fetch: (u, o) => net.fetch(u, o),
      cache: CACHE,
      liga: cfg.liga || null,
      moeda: cfg.moeda || null,
      log: (m) => { if (AMB.OLHO_DEBUG) try { fs.appendFileSync(AMB.OLHO_DEBUG, `preco: ${m}\n`); } catch {} },
    });
    // no modo de teste (print) a janela abre fora de qualquer monitor: não aparece em cima do jogo
    const p = MODO_PRINT ? { x: -9000, y: 0 } : posInicial();
    win = new BrowserWindow({
      width: Math.round(LARGURA * tamanho()), height: 300, x: p.x, y: p.y,
      frame: false, transparent: true, resizable: false, alwaysOnTop: true,
      skipTaskbar: !MODO_PRINT, focusable: false, hasShadow: false, show: false,
      title: 'Olho de Gato', icon: ICONE, backgroundColor: '#00000000',
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
    });
    win.setAlwaysOnTop(true, 'screen-saver');
    if (!MODO_PRINT) win.setIgnoreMouseEvents(true, { forward: true });
    win.loadFile(path.join(__dirname, 'index.html'), AMB.OLHO_DEBUG ? { search: 'debug=1' } : {});

    // a janela cresce com o conteúdo; se passar do fim da tela, sobe (sem mudar a âncora)
    ipcMain.on('altura', (_e, h, p) => {
      if (!isFinite(h)) return;
      altPagina = +h;
      if (p) {
        const novo = { dx: +p.dx || 0, dy: +p.dy || 0 };
        // o aviso abriu ou sumiu no meio do arrasto: a janela compensa, e o olho continua embaixo do mouse
        if (arrasto && !p.aberto) { arrasto.dx += (novo.dx - posOlho.dx) * tamanho(); arrasto.dy += (novo.dy - posOlho.dy) * tamanho(); }
        posOlho = novo; painelAberto = !!p.aberto;
      }
      porJanela();
    });
    ipcMain.handle('inicio', () => {
      const primeira = !MODO_PRINT && !cfg.jaAbriu; // boas-vindas com o passo a passo, só na primeira vez
      if (!primeira) ligarNovidade(); // o recado da atualização, uma vez, quando o jogo estiver na frente
      if (primeira) { cfg.jaAbriu = true; cfg.novidade = NOVIDADE; salvarCfg(); mostrarAte = Date.now() + 90000; } // com o jogo fechado, dá tempo de ler
      return { ...estado, semLog: !leLog(), primeira, mover, fechados: Array.isArray(cfg.fechados) ? cfg.fechados : [], recolhido: !MODO_PRINT && !!cfg.recolhido, print: !!MODO_PRINT, folga: folga(), aba: MODO_PRINT ? abaDoTeste() : cfg.aba || 'atos', categorias: preco.categorias(), teclas: carasTeclas(), precos: cfg.precos !== false, buscas: buscasMod.prontas(cfg.buscas), equipados: meusItens(), vista: vista(), diario: diarioAgora(), perigos: cfg.perigos || [], versao: VERSAO };
    });
    ipcMain.handle('buscas', minhasBuscas);
    ipcMain.handle('salvar-buscas', (_e, l) => { cfg.buscas = buscasMod.arrumar(l); salvarCfg(); mandarBuscas(); return minhasBuscas(); });
    ipcMain.handle('buscas-copiar', () => { const t = buscasMod.paraTexto(cfg.buscas); if (t) clipboard.writeText(t); return t ? t.split('\n').length : 0; });
    ipcMain.handle('buscas-colar', (_e, t) => { const r = buscasMod.juntar(cfg.buscas, buscasMod.deTexto(String(t || '').slice(0, 40000))); if (r.entraram) { cfg.buscas = r.lista; salvarCfg(); mandarBuscas(); } return { ...minhasBuscas(), entraram: r.entraram }; });
    ipcMain.on('idioma', (e) => { e.returnValue = { modo: idioma.modo() }; });
    ipcMain.handle('nomes-pt', nomesPt);
    ipcMain.handle('ajustes', meusAjustes);
    ipcMain.handle('ajustar', (_e, campo, v) => ajustar(String(campo || ''), v));
    ipcMain.on('fechar-ajustes', () => { if (ajuWin && !ajuWin.isDestroyed()) ajuWin.close(); });
    ipcMain.on('perigo', (_e, k, sim) => marcarPerigo(k, !!sim));
    ipcMain.on('fechar-buscas', () => { if (buscaWin && !buscaWin.isDestroyed()) buscaWin.close(); });
    ipcMain.on('abrir-gerador', () => shell.openExternal(GERADOR));
    ipcMain.handle('equipar', (_e, classe, f) => equipar(classe, f));
    ipcMain.handle('tabela', async (_e, cat) => {
      try { return await preco.tabela(String(cat || 'Runes')); } catch (e) { return { erro: e.message, itens: [] }; }
    });
    ipcMain.on('novidade-lida', fecharNovidade);
    ipcMain.handle('atualizar-info', () => atuDados());
    ipcMain.on('atualizar-agora', atualizarAgora);
    ipcMain.on('atualizar-pagina', () => shell.openExternal(PAGINA));
    ipcMain.on('fechar-programa', () => app.quit());
    ipcMain.on('aceitar-termos', aceitarTermos);
    ipcMain.on('ler-termos', (e) => abrirFora(e, TERMOS_EM));
    ipcMain.on('ver-regra', (e, qual) => { if (Object.hasOwn(REGRAS, String(qual))) abrirFora(e, REGRAS[qual]); });
    ipcMain.on('ver-novidades', () => { if (ajuWin && !ajuWin.isDestroyed()) ajuWin.close(); comecarNovidade(); });
    ipcMain.handle('teclas', listaTeclas);
    ipcMain.handle('trocar-tecla', (_e, id, nova) => trocarTecla(String(id || ''), String(nova || '')));
    ipcMain.on('fechar-teclas', () => { if (tecWin && !tecWin.isDestroyed()) tecWin.close(); });
    ipcMain.on('caixa', (_e, c) => { if (c && isFinite(c.w) && isFinite(c.h)) caixaVisivel = { x: (+c.x || 0) * tamanho(), y: (+c.y || 0) * tamanho(), w: Math.max(20, +c.w * tamanho()), h: Math.max(20, +c.h * tamanho()) }; });
    // "Buscar de novo" com o filtro que você ajustou no painel (ligar/desligar mods, mínimo de cada um)
    ipcMain.handle('rebuscar', async (_e, ref, ajustes) => {
      const lista = (Array.isArray(ajustes) ? ajustes : []).slice(0, 40).map((a) => ({ ativo: !!(a && a.ativo), min: a && typeof a.min === 'number' && isFinite(a.min) ? a.min : null }));
      // espera a vez na fila do trade (cooldown): o botão "Buscar de novo" mostra quanto falta
      const aviso = (a) => { if (win && !win.isDestroyed()) win.webContents.send('rebuscar-espera', a.espera ? { esperaAte: Date.now() + a.espera * 1000 } : { fila: a.fila || 0 }); };
      const v = visita;
      if (v) v.espera++;
      try { return await preco.rebuscar(+ref, lista, aviso); } catch (e) { return { erro: preco.explicar(e), calma: !!e.calma }; } finally { if (v) v.espera--; }
    });

    // "mais anúncios" na lista do painel: os 10 seguintes da mesma busca
    ipcMain.handle('mais-anuncios', async (_e, ref) => {
      const v = visita;
      if (v) v.espera++;
      try { return await preco.maisAnuncios(+ref); } catch (e) { return { erro: preco.explicar(e) }; } finally { if (v) v.espera--; }
    });

    // OLHO_DEBUG=<arquivo>: grava o que o painel faz (cliques, mouse) pra achar defeito
    const dbg = (...a) => { if (AMB.OLHO_DEBUG) try { fs.appendFileSync(AMB.OLHO_DEBUG, `${new Date().toISOString().slice(11, 23)} ${a.join(' ')}\n`); } catch {} };
    if (AMB.OLHO_DEBUG) {
      win.webContents.on('console-message', (_e, _n, msg) => dbg('tela:', msg));
      for (const c of ['interativo', 'arrastar', 'botao']) ipcMain.on(c, (_e, v) => dbg('ipc', c, JSON.stringify(v)));
    }
    // botões do painel: o mouse só "pega" no overlay em cima de um botão ou tarefa; no resto passa pro jogo
    ipcMain.on('interativo', (_e, v) => {
      if (!win || win.isDestroyed() || mover || MODO_PRINT) return;
      if (v) win.setIgnoreMouseEvents(false); else win.setIgnoreMouseEvents(true, { forward: true });
    });
    // janela dos preços do inventário: o mouse em cima do botão da busca detalhada ou da caixinha dela
    ipcMain.on('inv-interativo', (_e, v) => {
      if (!invWin || invWin.isDestroyed() || MODO_PRINT) return;
      if (v) invWin.setIgnoreMouseEvents(false); else invWin.setIgnoreMouseEvents(true, { forward: true });
    });
    ipcMain.on('inv-caixa', (_e, v) => { caixaDesde = v ? Date.now() : 0; });
    // "Buscar" na caixinha da busca detalhada (botão ao lado do preço do Ctrl+C no inventário): uma busca no trade com
    // os mods ligados e o mínimo de cada um (a % do valor do item). O preço novo fica na casa e aparece no aviso do olho.
    ipcMain.handle('rebuscar-casa', async (_e, k, ajustes) => {
      const m = invSeg && invSeg.marcas.get(String(k));
      if (!m || !m.aj) return { erro: 'esse preço saiu do inventário: aperte Ctrl+C no item de novo' };
      const lista = (Array.isArray(ajustes) ? ajustes : []).slice(0, 40).map((a) => ({ ativo: !!(a && a.ativo), min: a && typeof a.min === 'number' && isFinite(a.min) ? a.min : null }));
      const aviso = (a) => { if (invWin && !invWin.isDestroyed()) invWin.webContents.send('rebuscar-espera', a.espera ? { esperaAte: Date.now() + a.espera * 1000 } : { fila: a.fila || 0 }); };
      let r;
      try { r = await preco.rebuscar(m.aj.ref, lista, aviso); } catch (e) { return { erro: preco.explicar(e) }; }
      mostrarAte = Math.max(mostrarAte, Date.now() + 30000);
      aplicarVisibilidade();
      enviarPreco({ estado: 'ok', ...r });
      const atual = invSeg && invSeg.marcas.get(String(k));
      if (atual) {
        const p = precoCurto(r);
        if (p) Object.assign(atual, { txt: p.txt, div: p.div, nada: !!p.nada, duvida: !!p.duvida });
        const aj = ajusteDaBusca(r);
        if (aj) atual.aj = aj;
        mostrarInv(gradeTela());
      }
      return { ok: true, total: r.total || 0, txt: r.faixaTxt || r.estimativaTxt || null, poucos: !!r.poucos, todos: !!r.todos, id: r.id || null };
    });
    ipcMain.on('arrastar', (_e, v) => {
      if (!win || win.isDestroyed()) return;
      if (!v) { pararArrasto(); return; }
      if (arrasto) clearInterval(arrasto.t);
      const c = screen.getCursorScreenPoint();
      const [wx, wy] = win.getPosition();
      const ini = Date.now();
      arrasto = { antes: [wx, wy], dx: c.x - wx, dy: c.y - wy, t: setInterval(() => {
        if (!win || win.isDestroyed() || Date.now() - ini > 30000) { pararArrasto(); return; }
        const p = screen.getCursorScreenPoint();
        win.setPosition(Math.round(p.x - arrasto.dx), Math.round(p.y - arrasto.dy));
      }, 12) };
    });
    ipcMain.on('botao', (_e, b) => {
      b = String(b || '');
      if (b === 'recolher') alternarRecolhido(true);
      else if (b === 'abrir') alternarRecolhido(false);
      else if (/^aba:(atos|mapas|precos)$/.test(b)) { const doIcone = cfg.recolhido; trocarAba(b.slice(4)); if (doIcone && b === 'aba:precos') comecarVisita(); else fimVisita(); }
      else if (/^abrir:(atos|mapas|precos)$/.test(b)) { fimVisita(); trocarAba(b.slice(6)); } // pelo menu do olho: fica aberto até recolher
      else if (b === 'menu') ligarTeclar(); // o menu do olho abriu: o ajudante da busca já fica pronto
      else if (b === 'buscas') abrirBuscas();
      else if (b.startsWith('busca:')) { if (!MODO_PRINT) usarBusca(b.slice(6)); }
      else if (b === 'teclas') abrirTeclas();
      else if (b === 'ajustes') abrirAjustes();
      else if (b === 'log') { if (!MODO_PRINT) escolherLog(); }
      else if (b === 'diario-zerar') recomecarDiario(false);
      else if (b === 'diario-volta') recomecarDiario(true);
      else if (b === 'tela-parar') pararTudo();
      else if (b.startsWith('trade:') && !MODO_PRINT) abrirTrade(b.slice(6));
    });
    let progTeste = null;
    ipcMain.handle('progresso', (_e, perso) => (MODO_PRINT ? progTeste || {} : progresso[perso || 'padrao'] || {}));
    ipcMain.on('salvar-progresso', (_e, perso, dados) => {
      if (MODO_PRINT) return;
      progresso[perso || 'padrao'] = dados;
      salvarProgresso();
    });

    win.webContents.once('did-finish-load', () => {
      if (MODO_PRINT) {
        let teste = {};
        try { teste = JSON.parse(fs.readFileSync(arg('estado'), 'utf8').replace(/^﻿/, '')); } catch {}
        progTeste = teste.prog || null;
        if (teste.recolhido) win.webContents.send('modo', { mover: !!teste.mover, recolhido: !!teste.recolhido });
        win.webContents.send('estado', { tipo: teste.tipo || 'area', jogo: true, log: 'teste', ...teste });
        if (teste.ocr) setTimeout(() => win.webContents.send('ocr', { linhas: teste.ocr.map((t, i) => (typeof t === 'string' ? { t, x: 0, y: i * 20 } : t)) }), 300);
        // teste da aba Preços: "aba", "preco" (resultado pronto) ou "item" (texto do item: busca de verdade), "tela" (linhas lidas)
        if (teste.aba) win.webContents.send('modo', { mover: false, recolhido: !!teste.recolhido, aba: teste.aba });
        if (teste.historico) for (const h of teste.historico) win.webContents.send('preco', { estado: 'ok', ...h });
        if (teste.preco) setTimeout(() => win.webContents.send('preco', teste.preco), 200);
        if (teste.item) setTimeout(async () => { const t = fs.readFileSync(path.resolve(RAIZ, teste.item), 'utf8'); const r = await preco.precificar(t); win.webContents.send('preco', { estado: r.erro ? 'erro' : 'ok', ...r }); }, 100);
        if (teste.tela) setTimeout(async () => win.webContents.send('tela', { itens: await preco.precosNaTela(teste.tela.map((t, i) => (typeof t === 'string' ? { t, y: i * 20 } : t))) }), 150);
        // teste dos preços na tela (Expedição): "rotulos": { linhas: JSON do leitor de tela, fundo: print do jogo }.
        // Desenha fora da tela (offscreen) e grava <print>-rotulos.png: nada aparece no monitor.
        if (teste.rotulos) {
          (async () => {
            const linhas = JSON.parse(fs.readFileSync(path.resolve(RAIZ, teste.rotulos.linhas), 'utf8'));
            const itens = (await preco.precosNaTela(linhas, (teste.rotulos.altura || 1080) / 1080)).filter((x) => x.pos);
            win.webContents.send('tela', { itens, naTela: itens.length, mostrando: true });
            const W = teste.rotulos.largura || 1920, H = teste.rotulos.altura || 1080;
            // mesma conta do app de verdade: a janela só no pedaço da lista; o fundo é o print recortado nesse pedaço
            const { area, zoom, px, py, lista } = layoutRotulos(itens, { x: 0, y: 0, width: W, height: H });
            const J = { width: W }, e = H / 1080;
            const rw = new BrowserWindow({ width: area.width, height: area.height, show: false, frame: false, transparent: true, useContentSize: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, offscreen: true, partition: 'rotulos' } });
            rw.webContents.setFrameRate(10);
            await rw.loadFile(path.join(__dirname, 'rotulos.html'));
            rw.webContents.setZoomFactor(zoom);
            await rw.webContents.executeJavaScript(`{ const st = document.documentElement.style; st.setProperty('--fx', '${px(0)}px'); st.setProperty('--fy', '${py(0)}px'); st.setProperty('--fl', '${J.width / e}px'); } 0`);
            rw.webContents.send('rotulos', { lista, fundo: 'data:image/png;base64,' + fs.readFileSync(path.resolve(RAIZ, teste.rotulos.fundo)).toString('base64') });
            fs.writeFileSync(MODO_PRINT.replace(/\.png$/i, '') + '-rotulos-area.json', JSON.stringify(area));
            setTimeout(async () => {
              const img = await rw.webContents.capturePage();
              fs.writeFileSync(MODO_PRINT.replace(/\.png$/i, '') + '-rotulos.png', img.toPNG());
            }, 1200);
          })().catch((e) => fs.writeFileSync(MODO_PRINT.replace(/\.png$/i, '') + '-rotulos-erro.txt', String(e && e.stack)));
        }
        // teste do preço no inventário: "inventario": { fundo: print do jogo com o inventário aberto, qtds: { "col,lin": n }
        // (o número das pilhas; no teste não há leitor de texto), marcas: [{ col, lin, txt, div, raridade }] (Ctrl+C) }.
        // Reconhece as casas pelo desenho, desenha os preços fora da tela e grava <print>-inventario.png.
        if (teste.inventario) {
          (async () => {
            const { lerPng } = require('./png.js');
            const ti = teste.inventario;
            const bytes = fs.readFileSync(path.resolve(RAIZ, ti.fundo));
            const img = lerPng(bytes);
            const g = invMod.grade(ti.largura || 1920, ti.altura || 1080);
            const m = invMod.criar({ fetch: (u, o) => net.fetch(u, o), cache: CACHE });
            const casas = await m.lerCasas(img, g, 0, 0);
            for (const c of casas) if (ti.qtds && ti.qtds[c.chave]) c.qtd = ti.qtds[c.chave];
            const itens = await preco.precosDasCasas(casas);
            // extras: preços de mentira em casas escolhidas (ex.: várias moedas baratas juntas), em ex
            for (const x of ti.extras || []) itens.push({ col: x.col, lin: x.lin, chave: x.col + ',' + x.lin, nome: x.nome || 'teste', qtd: x.qtd || 1, div: x.ex / preco.exPorDiv(), txt: preco.txt(x.ex / preco.exPorDiv()), cada: !!x.cada, ambiguo: !!x.duvida });
            const marcas = new Map((ti.marcas || []).map((x) => [`${x.col},${x.lin}`, x]));
            const total = itens.reduce((a, x) => a + (x.div || 0), 0);
            win.webContents.send('inventario', { itens: itens.map((x) => ({ nome: x.nome, qtd: x.qtd, txt: x.txt, div: x.div, cada: x.cada })), marcas: marcas.size, total, totalTxt: preco.txt(total) });
            const J = { x: 0, y: 0, width: ti.largura || 1920, height: ti.altura || 1080 }, e = J.height / 1080;
            const { area, zoom, px, py, lista, grade } = layoutInv(itens, marcas, g, J);
            const rw = new BrowserWindow({ width: area.width, height: area.height, show: false, frame: false, transparent: true, useContentSize: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, offscreen: true, partition: 'rotulos' } });
            rw.webContents.setFrameRate(10);
            await rw.loadFile(path.join(__dirname, 'rotulos.html'));
            rw.webContents.setZoomFactor(zoom);
            await rw.webContents.executeJavaScript(`{ const st = document.documentElement.style; st.setProperty('--fx', '${px(0)}px'); st.setProperty('--fy', '${py(0)}px'); st.setProperty('--fl', '${J.width / e}px'); } 0`);
            rw.webContents.send('rotulos', { casas: lista, grade, abrir: ti.abrir || null, fundo: 'data:image/png;base64,' + bytes.toString('base64') });
            fs.writeFileSync(MODO_PRINT.replace(/\.png$/i, '') + '-inventario.json', JSON.stringify({ area, lista, itens: itens.map((x) => [x.chave, x.qtd, x.nome, x.txt]) }));
            setTimeout(async () => {
              const shot = await rw.webContents.capturePage();
              fs.writeFileSync(MODO_PRINT.replace(/\.png$/i, '') + '-inventario.png', shot.toPNG());
            }, 1200);
          })().catch((e) => fs.writeFileSync(MODO_PRINT.replace(/\.png$/i, '') + '-inventario-erro.txt', String(e && e.stack)));
        }
        if (!AMB.OLHO_ESCONDIDO) win.showInactive(); // escondido: só os desenhos fora da tela (serve com o jogo aberto)
        setTimeout(async () => {
          const img = await win.webContents.capturePage();
          fs.writeFileSync(MODO_PRINT, img.toPNG());
          // OLHO_DEBUG: grava também como estão os avisos e a janela (pra achar aviso que não aparece)
          if (AMB.OLHO_DEBUG) {
            try {
              const d = await win.webContents.executeJavaScript(`(() => { const t = document.getElementById('toasts'); const r = t.getBoundingClientRect(); const s = getComputedStyle(t); const f = t.firstElementChild; const fs2 = f ? getComputedStyle(f) : null; return JSON.stringify({ corpo: document.body.className, filhos: t.children.length, caixa: [r.x, r.y, r.width, r.height], display: s.display, vis: s.visibility, op: s.opacity, filho: f ? { cls: f.className, op: fs2.opacity, anim: fs2.animationName, caixa: (() => { const q = f.getBoundingClientRect(); return [q.x, q.y, q.width, q.height]; })(), html: f.innerHTML.slice(0, 200) } : null, janela: [innerWidth, innerHeight] }); })()`);
              fs.appendFileSync(AMB.OLHO_DEBUG, `print: ${d} bounds=${JSON.stringify(win.getBounds())}\n`);
            } catch (e) { fs.appendFileSync(AMB.OLHO_DEBUG, `print: erro ${e.message}\n`); }
          }
          app.exit(0);
        }, +(arg('espera') || 2200));
        setTimeout(() => app.exit(1), 25000); // se a foto travar, não fica uma janela de teste aberta na tela
        return;
      }
      aplicarTamanho();
      lerInicio();
      enviar('area');
      checarJogo();
      if (preso()) verTrava(); else win.showInactive();
      if (arg('sair-em')) setTimeout(() => app.quit(), +arg('sair-em') * 1000);
      setInterval(lerNovo, 400);
      setInterval(checarJogo, 4000);
      vigiarClipboard();
      carregarLigas();
      if (!MODO_PRINT) depoisDeAtualizar();
      if (VE_VERSAO) { primeiraVersao(); setInterval(verVersao, 3 * 3600000); }
      preco.carregarTroca().catch(() => {}); // já deixa os preços do poe.ninja prontos pro 1º Ctrl+C
    });

    if (MODO_PRINT) return;
    tray = new Tray(process.platform === 'win32' ? path.join(RAIZ, 'icone', 'olho.ico') : nativeImage.createFromPath(ICONE).resize({ width: 16, height: 16 })); // o .ico tem o desenho próprio pra 16, 20 e 24 px
    tray.setToolTip('Olho de Gato (PoE2)');
    tray.on('click', alternarVisivel);
    montarMenu();

    atalhos = { // a tecla de cada um está em teclas.js (e a escolhida, em cfg.teclas)
      precos: umaPorAperto(lerTudo), // preços da Expedição, do Ritual e do inventário (uma foto por aperto)
      missoes: umaPorAperto(lerMissoes), // o painel de missões (uma foto por aperto)
      mostrar: alternarVisivel,
      mover: () => travar(!mover),
      painel: () => alternarRecolhido(),
      anterior: () => win.webContents.send('navegar', -1),
      proxima: () => win.webContents.send('navegar', 1),
    };
    atualizarAtalhos();
    win.on('moved', () => { if (mover) { guardarLugar(lugarAntes); lugarAntes = win.getPosition(); } });
    // monitor ligado, desligado ou com outra resolução: a janela volta pra dentro da tela
    let telaMudou = null;
    for (const ev of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(ev, () => { clearTimeout(telaMudou); telaMudou = setTimeout(() => { if (!mover && !arrasto) mandarModo(); }, 600); });
  });

  // abrir de novo mostra a janela; "--sair" fecha o que está aberto
  app.on('second-instance', (_e, argv) => {
    if (argv.includes('--sair')) { app.quit(); return; }
    if (preso()) { verTrava(); return; }
    if (win) { visivel = true; mostrarAte = Date.now() + 30000; aplicarVisibilidade(); montarMenu(); }
  });
  app.on('will-quit', () => {
    saindo = true;
    if (clipProc) try { clipProc.kill(); } catch {}
    if (tecProc) try { tecProc.kill(); } catch {}
    globalShortcut.unregisterAll(); ocrParar();
    if (trab) try { trab.terminate(); } catch {}
    for (const a of [tmpFoto, tmpNum]) try { fs.unlinkSync(a); } catch {} // fotos temporárias do inventário
  });
  app.on('window-all-closed', () => app.quit());
}
