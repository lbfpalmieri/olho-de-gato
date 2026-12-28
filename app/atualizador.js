// Atualização com um clique (pedido do Buzi, 23/12): o botão "Atualizar agora" baixa a versão nova da página oficial do
// Olho de Gato no GitHub, confere o arquivo (tamanho e SHA-256 informados pelo GitHub) e só então instala.
// Desde a 1.5.0 ele baixa sozinho, com o jogo fechado, e o botão só reabre (pedido do Buzi, 27/12).
// Aqui fica a parte sem janela; quem mostra o cartão e fecha o programa é o main.js.
// Nada disto olha a tela do jogo nem a área de transferência.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const BASE = 'https://github.com/lbfpalmieri/olho-de-gato/releases/download/';
const NOMES = { instalado: 'Olho-de-Gato-Instalador.exe', portatil: 'Olho-de-Gato-Portatil.exe' };

function maior(a, b) {
  const p = (v) => String(v).split('.').map(Number), x = p(a), y = p(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

// resposta do GitHub → { versao, motivo, arquivo } ou null (não tem versão mais nova).
// arquivo = null quando falta alguma coisa (arquivo, tamanho, código SHA-256) ou o endereço não é o da página oficial:
// aí o programa só avisa, não baixa nem trava.
function lerVersao(j, { atual, portatil = false, base = BASE }) {
  const v = /^v?(\d+\.\d+\.\d+)$/.exec(String((j && j.tag_name) || ''));
  if (!v || j.draft || j.prerelease || !maior(v[1], atual)) return null;
  // a primeira linha do texto da versão diz o motivo
  const motivo = String(j.body || '').split('\n')[0].replace(/[*_`#]/g, '').trim().slice(0, 160);
  const nome = portatil ? NOMES.portatil : NOMES.instalado;
  const a = (Array.isArray(j.assets) ? j.assets : []).find((x) => x && x.name === nome);
  const sha = a && /^sha256:([0-9a-f]{64})$/i.exec(String(a.digest || ''));
  const url = `${base}${j.tag_name}/${nome}`;
  const ok = !!sha && a.browser_download_url === url && a.state !== 'starter' && Number.isInteger(a.size) && a.size > 0;
  return { versao: v[1], motivo, arquivo: ok ? { nome, url, tamanho: a.size, sha: sha[1].toLowerCase() } : null };
}

const erro = (m) => Object.assign(new Error(m), { nosso: true });

// baixa pra "<destino>.parte" e só vira "<destino>" se o tamanho e o SHA-256 baterem; se não, apaga e dá erro
async function baixar({ fetch, arquivo, destino, aoAndar = () => {}, espera = 30000 }) {
  const parte = `${destino}.parte`;
  try { fs.mkdirSync(path.dirname(destino), { recursive: true }); } catch {}
  const corta = new AbortController();
  let vigia = null;
  const viva = () => { clearTimeout(vigia); vigia = setTimeout(() => corta.abort(), espera); }; // a internet parou: desiste
  let f = null;
  try {
    viva();
    let r;
    try { r = await fetch(arquivo.url, { signal: corta.signal, cache: 'no-store' }); } catch { throw erro('não consegui falar com o GitHub. Confira a internet.'); }
    if (!r.ok || !r.body) throw erro(`o GitHub não entregou o arquivo (erro ${r.status}).`);
    try { f = await fs.promises.open(parte, 'w'); } catch { throw erro('não consegui gravar o arquivo nesta pasta.'); }
    const h = crypto.createHash('sha256'), leitor = r.body.getReader();
    let feito = 0;
    for (;;) {
      let c;
      try { c = await leitor.read(); } catch { throw erro('o download parou no meio. Confira a internet.'); }
      if (c.done) break;
      viva();
      const b = Buffer.from(c.value);
      feito += b.length;
      if (feito > arquivo.tamanho) { corta.abort(); throw erro('o arquivo baixado não bateu com o original, então não instalei.'); }
      h.update(b);
      try { await f.write(b); } catch { throw erro('faltou espaço no disco pra baixar a versão nova.'); }
      aoAndar(feito, arquivo.tamanho);
    }
    await f.close(); f = null;
    if (feito !== arquivo.tamanho || h.digest('hex') !== arquivo.sha) throw erro('o arquivo baixado não bateu com o original, então não instalei.');
    try { fs.unlinkSync(destino); } catch {}
    fs.renameSync(parte, destino);
    return destino;
  } catch (e) {
    if (f) await f.close().catch(() => {});
    try { fs.unlinkSync(parte); } catch {}
    throw e;
  } finally { clearTimeout(vigia); }
}

// o arquivo que já está no computador é o original? (conferido de novo na hora de abrir: pode ter sido mexido ou cortado)
async function confere(caminho, arquivo) {
  try {
    if (fs.statSync(caminho).size !== arquivo.tamanho) return false;
    const h = crypto.createHash('sha256');
    for await (const b of fs.createReadStream(caminho)) h.update(b);
    return h.digest('hex') === arquivo.sha;
  } catch { return false; }
}
// a versão portátil abre de outra pasta: copia e confere a cópia
async function copiar(de, para, arquivo) {
  try { await fs.promises.copyFile(de, para); } catch { throw erro('não consegui gravar o arquivo nesta pasta.'); }
  if (await confere(para, arquivo)) return para;
  try { fs.unlinkSync(para); } catch {}
  throw erro('o arquivo baixado não bateu com o original, então não instalei.');
}

// Versão portátil: o Windows não deixa mexer no arquivo de um programa aberto. Então a versão nova é copiada com outro
// nome pra mesma pasta, abre no lugar da antiga e, com a antiga já fechada, se copia por cima dela.
// O nome provisório muda se quem está aberto já é um arquivo provisório.
const PROVISORIOS = ['Olho-de-Gato-nova.exe', 'Olho-de-Gato-nova-2.exe'];
const ehProvisorio = (exe) => PROVISORIOS.includes(path.basename(exe));
const nomeProvisorio = (exe) => path.join(path.dirname(exe), path.basename(exe) === PROVISORIOS[0] ? PROVISORIOS[1] : PROVISORIOS[0]);
function porNoLugar(novo, alvo) { // true = o arquivo de sempre já é a versão nova
  try { fs.copyFileSync(novo, `${alvo}.parte`); fs.renameSync(`${alvo}.parte`, alvo); return true; }
  catch { try { fs.unlinkSync(`${alvo}.parte`); } catch {} return false; }
}

// abre um programa que continua vivo depois que este fecha; só responde quando ele abriu mesmo
function abrirSolto(exe, args) {
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (/^PORTABLE_EXECUTABLE_/i.test(k)) delete env[k];
  return new Promise((res, rej) => {
    let p;
    const falhou = () => rej(erro('o Windows não deixou abrir a versão nova.'));
    try { p = spawn(exe, args, { detached: true, stdio: 'ignore', env }); } catch { falhou(); return; }
    p.once('error', falhou);
    p.once('spawn', () => { p.unref(); res(); });
  });
}

// depois de atualizar, o instalador baixado (mais de 100 MB) não serve pra mais nada
function limparSobras(arquivos) {
  let faltou = false;
  for (const a of arquivos) { if (!a || !fs.existsSync(a)) continue; try { fs.unlinkSync(a); } catch { faltou = true; } }
  return !faltou;
}

module.exports = { BASE, NOMES, maior, lerVersao, baixar, confere, copiar, PROVISORIOS, ehProvisorio, nomeProvisorio, porNoLugar, abrirSolto, limparSobras };
