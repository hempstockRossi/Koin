/* ==========================================================================
   apicriptos.js — Orquestrador de cotações em tempo real
   Importa os pacotes de cada moeda e coordena a atualização da interface.

   Para adicionar uma nova moeda (ex: ETH):
     1. Crie src/js/apicriptos/eth.js com a função buscarETH()
     2. Importe aqui: import { buscarETH } from './eth.js';
     3. Adicione à lista COINS abaixo.
   ========================================================================== */

import { buscarBTC } from './btc.js';

/* ------------------------------------------------------------------
   CONFIGURAÇÃO
   ------------------------------------------------------------------ */

const INTERVALO = 30000; // atualiza a cada 30 segundos (em milissegundos)

// Lista de moedas monitoradas — adicionar ETH aqui quando o pacote estiver pronto
const COINS = [
  { buscar: buscarBTC, symbol: 'BTC', priceId: 'live-price-btc' },
  // { buscar: buscarETH, symbol: 'ETH', priceId: 'live-price-eth' }, ← próximo passo
];


/* ------------------------------------------------------------------
   FORMATAÇÃO
   Converte número puro para moeda brasileira
   Ex: 397122 → "R$ 397.122,00"
   ------------------------------------------------------------------ */

function formatarBRL(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(valor);
}


/* ------------------------------------------------------------------
   UTILITÁRIOS
   ------------------------------------------------------------------ */

// Aguarda N milissegundos — evita rate limit ao chamar a API em sequência
function aguardar(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Tenta buscar o preço até 2 vezes antes de desistir
async function buscarComRetry(buscarFn) {
  try {
    return await buscarFn();
  } catch {
    await aguardar(1000); // espera 1s antes de tentar de novo
    return await buscarFn(); // segunda tentativa (deixa propagar se falhar)
  }
}


/* ------------------------------------------------------------------
   ATUALIZA UM ELEMENTO NA TELA
   ------------------------------------------------------------------ */

function mostrarPreco(priceId, valor) {
  const el = document.getElementById(priceId);
  if (!el) return;

  el.textContent = formatarBRL(valor);

  // Pisca por 600ms para indicar atualização
  el.classList.add('atualizado');
  setTimeout(() => el.classList.remove('atualizado'), 600);
}

function mostrarErro(priceId) {
  const el = document.getElementById(priceId);
  if (el) el.textContent = 'indisponível';
}


/* ------------------------------------------------------------------
   STATUS DA CONEXÃO
   Controla a bolinha e o texto indicador na interface
   ------------------------------------------------------------------ */

function definirStatus(estado) {
  const ponto = document.getElementById('live-status-dot');
  const label = document.getElementById('live-status-label');
  if (!ponto || !label) return;

  const mapa = {
    conectando:  'conectando...',
    atualizando: 'atualizando...',
    online:      'ao vivo',
    parcial:     'parcialmente disponível',
    erro:        'erro de conexão',
  };

  ponto.dataset.status = estado;
  label.textContent    = mapa[estado] ?? estado;
}


/* ------------------------------------------------------------------
   CICLO DE ATUALIZAÇÃO
   Busca os preços de todas as moedas e atualiza a tela
   ------------------------------------------------------------------ */

async function atualizarTodas() {
  definirStatus('atualizando');

  let todasOk = true;

  // Processa cada moeda sequencialmente com 600ms entre cada chamada
  for (const moeda of COINS) {
    try {
      const preco = await buscarComRetry(moeda.buscar);
      mostrarPreco(moeda.priceId, preco);
    } catch (erro) {
      mostrarErro(moeda.priceId);
      todasOk = false;
      console.error(`[apicriptos] Erro ao buscar ${moeda.symbol}:`, erro.message);
    }
    await aguardar(600);
  }

  definirStatus(todasOk ? 'online' : 'parcial');
}


/* ------------------------------------------------------------------
   INICIALIZAÇÃO

   Script carregado com type="module" — o módulo só executa após o
   DOM estar pronto. O readyState check é mantido como segurança extra.
   ------------------------------------------------------------------ */

function iniciar() {
  definirStatus('conectando');
  atualizarTodas();
  setInterval(atualizarTodas, INTERVALO);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar);
} else {
  iniciar();
}
