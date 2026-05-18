/* ==========================================================================
   btc.js — Pacote BTC/BRL via Mercado Bitcoin
   Endpoint: GET https://api.mercadobitcoin.net/api/v4/tickers?symbols=BTC-BRL
   Documentação: https://api.mercadobitcoin.net/api/v4/docs
   ========================================================================== */

const URL_BTC = 'https://api.mercadobitcoin.net/api/v4/tickers?symbols=BTC-BRL';

/* Busca o preço atual do Bitcoin em reais.
   A API retorna um array — cada item tem o campo "last" com o último preço negociado. */
export async function buscarBTC() {
  const resposta = await fetch(URL_BTC);

  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

  const dados = await resposta.json();

  // A API retorna um array mesmo para uma única moeda
  if (!Array.isArray(dados) || dados.length === 0) {
    throw new Error('Resposta vazia da API');
  }

  // "last" é o último preço negociado — vem como string, convertemos para número
  const preco = parseFloat(dados[0].last);

  if (isNaN(preco)) throw new Error('Preço inválido');

  return preco;
}
