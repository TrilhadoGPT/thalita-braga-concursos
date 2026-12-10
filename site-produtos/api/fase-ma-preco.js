// Repassa o preço por faixa da FASE-MA. A CDN guarda por 60 s; erro nunca é guardado.
const ORIGEM = "https://gancho.trilhadogpt.com/fase-ma/preco";

function createFaseMaPrecoHandler(dependencies = {}) {
  return async function handler(request, response) {
    response.setHeader("Content-Type", "application/json; charset=utf-8");

    if (request.method !== "GET" && request.method !== "HEAD") {
      response.statusCode = 405;
      response.setHeader("Allow", "GET, HEAD");
      response.setHeader("Cache-Control", "no-store");
      response.end('{"erro":"metodo nao permitido"}');
      return;
    }

    try {
      const fetchImpl = dependencies.fetchImpl ?? globalThis.fetch;
      const origem = await fetchImpl(ORIGEM, { redirect: "error", signal: AbortSignal.timeout(4000) });
      if (!origem.ok) throw new Error("origem indisponivel");
      const dados = await origem.json();
      if (typeof dados.preco_atual !== "number" || !(dados.preco_atual > 0) || dados.preco_atual > 157) {
        throw new Error("preco invalido");
      }
      response.statusCode = 200;
      response.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
      response.end(JSON.stringify(dados));
    } catch {
      response.statusCode = 503;
      response.setHeader("Cache-Control", "no-store");
      response.end('{"erro":"preco indisponivel"}');
    }
  };
}

module.exports = createFaseMaPrecoHandler();
module.exports.createFaseMaPrecoHandler = createFaseMaPrecoHandler;
