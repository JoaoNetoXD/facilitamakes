# Análise de XML de notas de compra

A Muse envia `POST /api/nota/analisar` com `Authorization: Bearer <NOTA_SECRET>` e `Content-Type: application/json`. O corpo JSON inteiro pode ter até 2 MB e deve incluir o XML da NF-e, como em `{ "xml": "<nfeProc>...</nfeProc>" }`. A resposta traz resumo, anomalias e perguntas em português.

- `pronto` traz o XML corrigido, as mudanças e as receitas sugeridas para revisão humana.
- `perguntas` pede confirmação do lojista. Envie novamente o XML original com `respostas` por número de item. Exemplo de divisão por caixa com 12 unidades: `{"17":{"nItem":17,"acao":"dividir_cores","modo":"porBox","cores":[{"hiperCodigo":200,"qtd":4},{"hiperCodigo":250,"qtd":4},{"hiperCodigo":300,"qtd":4}],"anomalias":[]}}`.
- `falhou` traz os problemas na nota original ou os motivos que impedem a liberação do XML após a segunda proposta. Os três estados usam HTTP 200. O endpoint devolve 401 para falha de autenticação, 400 para corpo inválido, 413 para corpo acima de 2 MB e 502 quando a análise não pode ser executada.

Configure `NOTA_SECRET` para a Muse e `ANTHROPIC_API_KEY` para a proposta. `NOTA_IA_MODEL` é opcional e usa `claude-sonnet-5-5` por padrão. `LOJA_CNPJS` aceita CNPJs de 14 dígitos separados por vírgula e restringe a análise às notas destinadas a essas lojas.

O robô de estoque atualiza a cópia do catálogo Hiper no Redis configurado por `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` ou `KV_REST_API_URL` e `KV_REST_API_TOKEN`. A análise usa essa cópia e devolve `catalogoAntigo: true` a partir de duas horas. Se a chave estiver ausente ou o Redis estiver desconfigurado, a análise consulta o Hiper com `HIPER_SECURITY_KEY` e mantém o catálogo em memória por dez minutos.

Na fase 1, o endpoint devolve sugestões. A pessoa responsável pode versionar receitas revisadas em `data/receitas-box.json` sob a chave `CNPJ:cProd`. A aplicação das sugestões aos sistemas fica para uma fase posterior.
