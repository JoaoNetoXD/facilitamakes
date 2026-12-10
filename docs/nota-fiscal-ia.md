# Análise de XML de notas de compra

Configure `NOTA_SECRET` para a Muse e `ANTHROPIC_API_KEY` para a proposta. `NOTA_IA_MODEL` é opcional e usa `claude-sonnet-5-5` por padrão. `LOJA_CNPJS` aceita CNPJs de 14 dígitos separados por vírgula e restringe a análise às notas destinadas a essas lojas.

O robô de estoque atualiza a cópia do catálogo Hiper no Redis configurado por `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` ou `KV_REST_API_URL` e `KV_REST_API_TOKEN`. A análise usa essa cópia e devolve `catalogoAntigo: true` a partir de duas horas. Se a chave estiver ausente ou o Redis estiver desconfigurado, a análise consulta o Hiper com `HIPER_SECURITY_KEY` e mantém o catálogo em memória por dez minutos.

O serviço guarda as notas e as análises no Supabase. Configure `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no servidor. Para cada chave `CNPJ:cProd`, a receita ativa do banco tem prioridade sobre a receita em `data/receitas-box.json`.

## Endereços para a Muse

Envie `Authorization: Bearer <NOTA_SECRET>` em todas as chamadas e `Content-Type: application/json` nos POSTs. A aprovação acontece somente na página do proprietário.

| Endpoint | Corpo | Resposta |
| --- | --- | --- |
| `POST /api/nota/analisar` | `{ "xml": "<nfeProc>...</nfeProc>" }`, até 2 MB de JSON | `id`, `revisao`, `status`, `resumo`, `anomalias`, `perguntas`, `falhas`, `mudancas`, `catalogoAntigo` e `existente`. Reenviar o mesmo XML reutiliza a análise salva quando está atualizada. |
| `POST /api/nota/[id]/responder` | `{ "revisao": 2, "respostas": { "17": { "nItem": 17, "acao": "manter", "anomalias": [] } } }` | Os mesmos campos de `/analisar`, com `existente: true` e a revisão atualizada. |
| `GET /api/nota/[id]` | — | `id`, `chave`, `numero`, `emitente_cnpj`, `status`, `revisao`, `pendente` (booleano), `resumo`, `anomalias`, `perguntas`, `falhas`, `mudancas`, `tokens_entrada`, `tokens_saida`, `custo_usd`, `criado_em` e `atualizado_em`. |
| `GET /api/nota/[id]/xml` | — | XML aprovado em `application/xml; charset=utf-8` e o hash no cabeçalho `x-nota-xml-hash`. |
| `POST /api/nota/[id]/reservar` | `{ "xml_hash": "<valor de x-nota-xml-hash>" }` | `id`, `status` (`lancando`) e `revisao`. |
| `POST /api/nota/[id]/lancada` | `{}` ou `{ "detalhe": { ... } }` | `id`, `status` (`lancada`) e `revisao`. |

A análise devolve `analisada` quando está pronta para revisão, `aguardando_pai` quando precisa de respostas e `falhou` quando a conferência encontra falhas. Esses estados usam HTTP 200.

O HTTP 401 indica que o Bearer está ausente ou incorreto. O 503 indica que o banco de notas está desconfigurado. O 409 indica um conflito, como chave igual com XML diferente, revisão desatualizada, XML aprovado indisponível ou reserva recusada. Conflitos do banco incluem o campo `codigo`. O 404 indica ID inválido ou nota inexistente. O 400 indica entrada inválida, o 413 indica corpo acima do limite (2 MB em `/analisar` e 64 KB nos demais POSTs) e o 502 indica falha ao executar a operação.

Se `POST /responder` retornar 502, consulte `GET /api/nota/[id]`. Se a resposta indicar `pendente: true`, reenvie o mesmo XML em `POST /api/nota/analisar` para retomar a análise com as respostas já gravadas.

Para lançar a nota, consulte o status até `aprovada`, baixe o XML com `GET /xml` e faça `POST /reservar` com o valor de `x-nota-xml-hash`. Após a reserva, importe o XML no Hiper. Quando a importação terminar, confirme com `POST /lancada`.
