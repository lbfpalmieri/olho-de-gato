// As buscas salvas (regex) da caixa de procurar do baú e da loja: nome + texto. Só contas, sem Electron.
// O texto vai pro jogo do jeito que está aqui. A caixa do jogo aceita até 250 letras e corta o resto.
const LIMITE = 250, MAXIMO = 30, NOME = 40;

// sem quebra de linha nem letra invisível (elas escondem o começo de um texto que veio de outra pessoa)
const umaLinha = (t) => String(t == null ? '' : t).replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]+/g, '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').trim();
// no jogo, texto que começa assim é mensagem (@nome, #global…) ou comando (/exit): esse nunca é colado sozinho
const pareceChat = (t) => /^[/@#$%&_]/.test(umaLinha(t));
const novoId = (usados) => { let i = 1; while (usados.has(`b${i}`)) i++; return `b${i}`; };

// o que está gravado (ou o que veio da janela) → a lista certa: sem item vazio, sem id repetido, nada maior que o jogo aceita
function arrumar(lista) {
  const out = [], usados = new Set();
  for (const b of Array.isArray(lista) ? lista : []) {
    if (!b || typeof b !== 'object' || out.length >= MAXIMO) continue;
    const texto = umaLinha(b.texto).slice(0, LIMITE), nome = umaLinha(b.nome).slice(0, NOME);
    if (!texto && !nome) continue;
    let id = /^b\d{1,4}$/.test(String(b.id)) && !usados.has(b.id) ? b.id : null;
    if (!id) id = novoId(new Set([...usados, ...lista.map((x) => x && x.id)]));
    usados.add(id);
    out.push({ id, nome: nome || texto.slice(0, NOME), texto });
  }
  return out;
}
// as que dão pra usar no jogo (com texto)
const prontas = (lista) => arrumar(lista).filter((b) => b.texto);
const achar = (lista, id) => prontas(lista).find((b) => b.id === id) || null;

// a lista em texto, uma busca por linha ("nome => texto"), pra guardar ou mandar pra alguém, e de volta
const SEPARA = ' => ';
const paraTexto = (lista) => prontas(lista).map((b) => `${b.nome.split(SEPARA).join(' ')}${SEPARA}${b.texto}`).join('\n');
function deTexto(t) {
  const out = [];
  for (const l of String(t == null ? '' : t).split(/\r?\n/)) {
    const linha = umaLinha(l); if (!linha) continue;
    const i = linha.indexOf(SEPARA);
    out.push(i > 0 ? { nome: linha.slice(0, i), texto: linha.slice(i + SEPARA.length) } : { nome: '', texto: linha });
  }
  return arrumar(out);
}
// junta as novas às que já existem: texto repetido não entra de novo
function juntar(lista, novas) {
  const de = arrumar(lista), tem = new Set(de.map((b) => b.texto));
  const entram = arrumar(novas).filter((b) => b.texto && !tem.has(b.texto)).slice(0, MAXIMO - de.length);
  return { lista: arrumar([...de, ...entram.map(({ nome, texto }) => ({ nome, texto }))]), entraram: entram.length };
}

module.exports = { LIMITE, MAXIMO, pareceChat, arrumar, prontas, achar, paraTexto, deTexto, juntar };
