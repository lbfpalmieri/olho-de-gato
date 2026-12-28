// o cartão dos termos de uso: aceitar, ler o texto completo ou fechar o programa
const $ = (id) => document.getElementById(id);
if (window.olho) {
  $('aceitar').addEventListener('click', () => window.olho.aceitarTermos());
  $('completos').addEventListener('click', () => window.olho.lerTermos());
  for (const b of document.querySelectorAll('[data-regra]')) b.addEventListener('click', () => window.olho.verRegra(b.dataset.regra));
  $('recusar').addEventListener('click', () => window.olho.fecharPrograma());
}
