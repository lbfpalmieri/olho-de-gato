// o cartão "saiu versão nova": o botão (Reabrir agora, se ela já veio), o andamento e o que fazer se der errado
const $ = (id) => document.getElementById(id);
const mb = (n) => Math.round(n / 1048576);

function mostrar(d) {
  if (d.versao) $('versao').textContent = d.versao;
  if (d.motivo !== undefined) { $('motivo').textContent = d.motivo; $('motivo').hidden = !d.motivo; }
  if (!d.fase) return;
  document.body.dataset.fase = d.fase;
  if (d.fase === 'pronto' || d.fase === 'baixada') {
    const ja = d.fase === 'baixada';
    $('faixa').textContent = ja ? 'Já está baixada: é só reabrir' : 'Atualize para continuar usando o Olho de Gato';
    $('atualizar').textContent = ja ? 'Reabrir agora' : 'Atualizar agora';
    $('como').textContent = ja ? 'Ele fecha, atualiza e abre de novo sozinho.' : `Ele baixa${d.tamanho ? ` (${mb(d.tamanho)} MB)` : ''}, instala e abre de novo sozinho.`;
  }
  if (d.fase === 'baixando') {
    const p = d.total ? Math.min(100, Math.floor((d.feito / d.total) * 100)) : 0;
    $('cheio').style.transform = `scaleX(${p / 100})`;
    $('andamento').textContent = `Baixando: ${p}% (${mb(d.feito)} de ${mb(d.total)} MB)`;
  } else if (d.fase === 'instalando') {
    $('cheio').style.transform = 'none';
    $('andamento').textContent = 'Atualizando. Ele fecha e volta sozinho em até 1 minuto.';
  } else if (d.fase === 'erro') {
    $('erro').textContent = `Não deu certo: ${d.erro}`;
    $('atualizar').textContent = 'Tentar de novo';
  }
}

if (window.olho) {
  window.olho.aoAtualizar(mostrar);
  window.olho.atualizarInfo().then(mostrar);
  $('atualizar').addEventListener('click', () => window.olho.atualizarAgora());
  $('pagina').addEventListener('click', () => window.olho.atualizarPagina());
  $('fechar').addEventListener('click', () => window.olho.fecharPrograma());
}
