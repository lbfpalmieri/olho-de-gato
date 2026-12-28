// Diário de mapas (endgame): quanto tempo cada mapa levou, quanto tempo passou fora deles e quantas mortes.
// Tudo sai do Client.txt, o log que o próprio jogo grava: a hora de cada linha, a área gerada e "has been slain".
// Não olha a tela, não lê memória e não guarda nome de personagem.
'use strict';

const PAUSA = 45 * 60000;  // 45 min sem entrar em mapa nenhum: a próxima já é outra sessão
const GUARDA = 60;         // quantos mapas ficam na lista
const CORRIDO = 10000;     // entrou e saiu em menos de 10 s: não conta

const reHora = /^(\d{4})\/(\d\d)\/(\d\d) (\d\d):(\d\d):(\d\d) /;
const reArea = /Generating level (\d+) area "([^"]+)" with seed (\d+)/;
const reNome = /\[SCENE\] Set Source \[([^\]]+)\]/;
const reMorte = /\[INFO Client \d+\] : (\S+) (?:has been slain|foi mort[oa]|morreu)\.?$/;
const hora = (l) => { const m = reHora.exec(l); return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : 0; };

const ehMapa = (id) => /^(Map(?!_HildaCampsite)|ExpeditionLogBook_|RitualLeagueBoss|Delirium_HungerBoss|Abyss_Pinnacle|ChayulaLeague)/.test(id);
// cidade, esconderijo ou campanha: o relógio do mapa para. O resto (a arena do chefe da expedição, um buraco do Abismo) é parte dele
const ehFora = (id) => /^(Hideout|G\d|G_|Conquerors_|Map_HildaCampsite|Sanctum_|IncursionHub|Abyss_Hub|Abyss_Intro)|_?[Tt]own/.test(id);
// "MapSunTemple" → "Sun Temple", enquanto o jogo não diz o nome de verdade
const nomeCru = (id) => id.replace(/^Map(UberBoss_|Unique)?|^ExpeditionLogBook_/, '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim() || id;

function criar() {
  let mapas = [];      // do mais velho pro mais novo: { id, seed, nome, nivel, em, dentro, mortes, fim }
  let atual = null;    // o mapa aberto (mesmo com você no esconderijo: dá pra voltar pelo portal)
  let entrou = 0;      // quando entrou no mapa pela última vez; 0 = está fora
  let saiu = 0;        // quando saiu
  let sessao = 0;      // quando a sessão começou
  let ultima = 0;      // a hora da última linha lida
  let anterior = '';   // a linha de antes (a hora dela é a hora em que o jogo fechou, quando ele abre de novo)
  let copia = null;    // como estava antes de recomeçar, pro "desfazer"

  function sair(t) {
    if (!entrou || !atual) return;
    atual.dentro += Math.max(0, t - entrou);
    atual.fim = t; entrou = 0; saiu = t;
  }
  function fechar() {
    if (atual && atual.dentro < CORRIDO && !atual.mortes) mapas = mapas.filter((m) => m !== atual);
    atual = null;
  }
  // uma linha do log. Devolve true quando mudou alguma coisa que aparece na tela
  function linha(l) {
    const de = anterior; if (l) anterior = l;
    // o jogo abriu de novo: se ele fechou com você dentro do mapa, o relógio parou naquela hora
    if (l.includes('LOG FILE OPENING')) { if (!entrou) return false; sair(hora(de) || ultima || hora(l)); return true; }
    let m = reArea.exec(l);
    if (m) {
      const t = hora(l); if (!t) return false;
      ultima = t;
      const [, nivel, id, seed] = m;
      if (ehMapa(id)) {
        if (atual && atual.id === id && atual.seed === seed) { if (!entrou) entrou = t; return true; } // voltou pelo portal
        sair(t); fechar(); copia = null;
        if (!sessao || t - (saiu || sessao) > PAUSA) sessao = t;
        atual = { id, seed, nome: nomeCru(id), nivel: +nivel, em: t, antes: saiu && saiu >= sessao ? t - saiu : 0, dentro: 0, mortes: 0, fim: 0, semNome: true };
        mapas.push(atual); if (mapas.length > GUARDA) mapas.shift();
        entrou = t;
        return true;
      }
      if (ehFora(id)) { const mudou = !!entrou; sair(t); return mudou; }
      return false;
    }
    if (atual && atual.semNome && entrou && (m = reNome.exec(l))) {
      if (m[1] === '(null)' || m[1] === 'Atlas') return false;
      atual.nome = m[1]; delete atual.semNome;
      return true;
    }
    if (entrou && atual && reMorte.test(l)) { atual.mortes++; ultima = hora(l) || ultima; return true; }
    return false;
  }
  // o jogo fechou: o relógio do mapa para
  function parar(t) { if (!entrou) return false; sair(t || Date.now()); return true; }

  // o que o painel mostra. Os tempos vão em milésimos; "desde" é a hora em que o relógio começou (o painel anda sozinho)
  function resumo(agora = Date.now()) {
    if (!mapas.length) return null;
    const passou = !entrou && agora - saiu > PAUSA; // parou de jogar: mostra a última sessão, sem relógio
    const da = mapas.filter((m) => m.em >= sessao);
    const prontos = da.filter((m) => m !== atual || !entrou).filter((m) => m.dentro >= CORRIDO);
    const soma = prontos.reduce((s, m) => s + m.dentro, 0);
    const esperas = da.filter((m) => m.antes > 0).map((m) => m.antes);
    const fim = entrou ? agora : saiu;
    const horas = (fim - sessao) / 3600000;
    return {
      atual: atual && !passou ? { nome: atual.nome, nivel: atual.nivel, dentro: atual.dentro, desde: entrou || 0, fora: entrou ? 0 : saiu, mortes: atual.mortes } : null,
      sessao: { em: sessao, fim: passou ? fim : 0, mapas: prontos.length + (entrou ? 1 : 0), mortes: da.reduce((s, m) => s + m.mortes, 0),
        media: prontos.length ? soma / prontos.length : 0, espera: esperas.length ? esperas.reduce((a, b) => a + b, 0) / esperas.length : 0,
        porHora: prontos.length >= 2 && horas > 0 ? prontos.length / horas : 0 },
      lista: prontos.slice(-12).reverse().map((m) => ({ nome: m.nome, nivel: m.nivel, dentro: m.dentro, mortes: m.mortes })),
    };
  }
  function zerar() { mapas = []; atual = null; entrou = 0; saiu = 0; sessao = 0; ultima = 0; anterior = ''; copia = null; }
  // só conta de "t" pra frente. O mapa que já estava aberto fica, com o relógio e as mortes a partir dali
  function desde(t) {
    if (!t || !mapas.length) return;
    const aberto = entrou && atual ? atual : null;
    mapas = mapas.filter((m) => m.em >= t || m === aberto);
    if (atual && !mapas.includes(atual)) atual = null;
    if (aberto && aberto.em < t) { Object.assign(aberto, { em: t, dentro: 0, mortes: 0, antes: 0 }); entrou = Math.max(entrou, t); }
    if (sessao < t) { sessao = t; if (!entrou && saiu < t) saiu = t; }
  }
  // sessão nova do zero, pelo botão. Dá pra desfazer até entrar em outro mapa
  function recomecar(t = Date.now()) {
    const c = { mapas: mapas.map((m) => ({ ...m })), qual: mapas.indexOf(atual), entrou, saiu, sessao };
    desde(t); copia = c;
  }
  function desfazer() {
    if (!copia) return false;
    const parou = !entrou; // saiu do mapa depois de recomeçar: o relógio não pode voltar a correr
    mapas = copia.mapas; atual = mapas[copia.qual] || null; sessao = copia.sessao;
    if (parou && copia.entrou) { entrou = copia.entrou; sair(Math.max(saiu, copia.entrou)); } else { entrou = copia.entrou; saiu = copia.saiu; }
    copia = null;
    return true;
  }
  return { linha, parar, resumo, zerar, desde, recomecar, desfazer, desfaz: () => !!copia, ultima: () => ultima };
}

module.exports = { criar, ehMapa, nomeCru };
