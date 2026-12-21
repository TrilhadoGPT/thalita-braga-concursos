// Checkout do lançamento (R$ 397). A oferta é "só hoje", mas o link fica no ar até as 4h da manhã de 22/12 (Brasília).
// Depois desse horário o botão da última tela some sozinho.
// Preços do Intensivo SIM, na ordem em que aparecem na tela de preço.
// Só o R$ 397 vale hoje (lançamento). Depois entram o lote 01 e o valor final.
window.OFERTA = {
  checkout: { url: "https://pay.kiwify.com.br/b9lTXOB", ate: "2026-12-22T04:00:00-03:00" },
  escada: [
    { rotulo: "Só hoje", detalhe: "lançamento", valor: 397, quente: true },
    { rotulo: "Depois, lote 01", detalhe: "", valor: 447 },
    { rotulo: "Depois do lote 01", detalhe: "", valor: 497 }
  ]
};
