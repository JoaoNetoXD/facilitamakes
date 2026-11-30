# Robô de estoque (MATRIZ + FILIAL)

O robô deixa o estoque do site igual ao que existe nas duas lojas: **MATRIZ + FILIAL** do Hiper.

- A MATRIZ vem da API oficial do Hiper (a mesma da integração de hoje).
- A FILIAL não aparece na API. O robô entra no painel `facilitasrn.hiper.com.br` com um usuário próprio, só para **consultar** a posição de estoque.
- Cada rodada confere cerca de 150 códigos. A próxima rodada continua de onde a anterior parou e, ao fim da lista, recomeça do início.

## Por que, por enquanto, ele só baixa estoque

O app da Nuvemshop ainda não tem permissão para ler pedidos. Sem essa leitura, o robô não sabe se uma peça já foi vendida no site e ainda não deu baixa no Hiper. Se ele aumentasse o estoque, poderia colocar de volta uma peça já vendida.

Por isso:

- **Reduções** (o site mostra mais do que existe nas lojas): o robô pode gravar, quando estiver em `apply`.
- **Aumentos** (as lojas têm mais do que o site mostra): aparecem só no relatório. O robô nunca grava aumento.

## O que o João precisa fazer

O agendamento, o webhook e o código já estão prontos. Faltam três coisas, todas na mão do João:

1. **Definir a senha do usuário do robô no Hiper.** O agente cria o usuário (só consulta de posição de estoque, sem 2FA, usado só pelo robô). O João define a senha dele. O agente nunca digita senha.
2. **Cadastrar 3 variáveis na Vercel** (projeto `facilitamakes`, Settings, Environment Variables, ambiente Production):
   - `HIPER_PANEL_USER`: e-mail do usuário do robô.
   - `HIPER_PANEL_PASSWORD`: senha do usuário do robô. Digite só na Vercel. Não mande no chat e não grave em arquivo.
   - `NUVEMSHOP_ACCESS_TOKEN`: o token do app da Nuvemshop. Para copiar sem ver o valor, rode na raiz do repositório:

     ```powershell
     node scripts/hiper-nuvemshop/copy-nuvemshop-token.mjs
     ```

     O script lê `nuvemshop/theme-recife-facilita/.nuvem`, põe o token na área de transferência e mostra só quantos caracteres copiou. Cole na Vercel e depois copie qualquer outro texto para limpar a área de transferência.
3. **Reautorizar o app da Nuvemshop com leitura de pedidos** (`read_orders`). Isso libera, no futuro, os aumentos com segurança.

Depois do redeploy, o robô roda sozinho em `simulate`. Leia os relatórios por 1 a 2 dias (logs da Vercel, linha `[stock-robot]`) antes de dar o OK para `apply`.

## Ligar e desligar

O controle é a variável `STOCK_ROBOT_MODE` na Vercel:

| Valor | O que faz |
| --- | --- |
| `off` | Não lê nada e não grava nada. |
| `simulate` (padrão) | Lê tudo e monta o relatório. Não grava nada no site. |
| `apply` | Grava **só as reduções**, uma variante por vez. Aumentos continuam só no relatório. |

Depois de mudar o valor, faça um novo deploy (ou um redeploy) para a mudança valer.

Ajustes opcionais:

- `STOCK_ROBOT_SLICE_SIZE`: códigos por rodada (padrão 150).
- `STOCK_ROBOT_MAX_CHANGES`: máximo de reduções gravadas por rodada (padrão 20). As demais ficam para a próxima rodada.
- `HIPER_PANEL_URL`: endereço do painel (padrão `https://facilitasrn.hiper.com.br`).

- `HIPER_PANEL_TAKEOVER`: padrão ligado. Se o Hiper disser que o usuário do robô já está conectado (a sessão da rodada anterior), o robô faz o mesmo que o botão "conectar mesmo assim" da tela, uma única vez. Não é nova tentativa de senha. Use `false` para desligar e parar a rodada nesse caso.

O robô também usa variáveis que já existem na Vercel: `SYNC_SECRET` (rota manual), `HIPER_SECURITY_KEY` e `NUVEMSHOP_STORE_ID`. Redis/Upstash é opcional (veja "Sem Redis").

## Como rodar e ver o relatório

A rota manual é `/api/integrations/stock-robot` e exige o cabeçalho `Authorization: Bearer <SYNC_SECRET>`.

- `POST` ou `GET` roda uma rodada e devolve o relatório.
- `GET ?report=1` só mostra o relatório da última rodada, sem rodar outra (precisa do Redis; sem ele, veja os logs).

Cada rodada, manual ou agendada, também grava uma linha curta no log da Vercel, começando com `[stock-robot]`: contagens e `sku:site>alvo` das reduções. Sem segredos.

O relatório diz, em português:

- o que o robô baixou (ou baixaria, em simulação), de quanto para quanto, com MATRIZ e FILIAL;
- os aumentos que ficaram só no relatório, com o motivo quando estão bloqueados;
- os produtos com MATRIZ diferente entre a API e o painel (o robô não mexe neles);
- os códigos que o painel não conseguiu ler.

## Quando o robô para sozinho

Ele para a rodada inteira, não grava nada e não avança a fila quando:

- o login no painel falha (uma única tentativa por rodada, para não bloquear o usuário);
- o painel pede 2FA, ou diz que o usuário já está conectado mesmo depois de retomar a sessão uma vez;
- o painel devolve a tela de login no lugar dos dados (sessão expirada);
- o painel ou a Nuvemshop pedem para esperar (erro 429);
- a loja não confirma o estoque simples (`has_multicd=false`) e o modo é `apply`;
- uma gravação no site falha.

O motivo aparece no relatório. O robô nunca clica em "Sair" no painel.

Regras de segurança que o robô sempre segue:

- Antes de gravar, ele relê o produto no site. Pula se o saldo já caiu até o alvo, se o produto mudou ou se o código de barras não bate.
- Grava com `PUT` em uma variante por vez (`/products/{id}/variants/{id}`). Nunca grava a lista inteira de variantes.
- Não mexe em rascunhos, preço, publicação nem em produtos com vínculo em revisão.

## Agendamento (Vercel Schedules, já configurado)

O `vercel.json` declara o schedule `facilita-stock-robot`, a cada 15 minutos, apontando para a função privada `app/api/integrations/stock-robot/scheduled/route.js`.

- A função não tem URL pública. Só o agendador da Vercel chama, então não precisa de `CRON_SECRET`.
- No plano Hobby a Vercel atrasa cada disparo em até 15 minutos (jitter). A fatia não depende disso: ela usa o horário agendado, não o da execução.
- Começa a rodar no primeiro deploy de produção depois do merge, em `simulate`. Para pausar sem deploy: Vercel, projeto, Schedules, Disable. Ou `STOCK_ROBOT_MODE=off` e redeploy.

## Sem Redis

A produção não tem Redis. Nesse caso:

- A fatia sai do relógio: o robô ordena os códigos vinculados, divide em fatias de 150 e escolhe a fatia `floor(horário / 15 min) mod número de fatias`. Com cerca de 370 códigos, cada produto é conferido mais ou menos a cada 45 minutos.
- O relatório vai para a resposta e para o log. `?report=1` fica vazio.
- Não há trava entre instâncias. Isso é seguro porque o robô só baixa estoque e relê o produto antes de cada gravação.

Se um dia houver Upstash/KV (`UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` ou `KV_REST_API_URL`/`KV_REST_API_TOKEN`), o robô passa a usar sozinho cursor, trava de 10 minutos, sessão do painel e último relatório.

## Webhook do Hiper

Endereço para cadastrar no Hiper (Loja virtual, webhooks de Estoque, Produto e Pedido de venda):

```
https://<dominio-de-producao>/api/integrations/hiper-webhook
```

- O Hiper não assina o webhook, então o payload é só uma dica de **quais** produtos reler. O robô nunca usa quantidade vinda do webhook: ele relê API, painel e site e passa pelas mesmas regras.
- Aceita até 30 códigos por chamada. Chamadas seguidas na mesma instância se juntam e rodam no máximo uma vez por minuto.
- Responde 200 na hora e roda em segundo plano. O log guarda só os nomes das chaves do payload (`[hiper-webhook]`), para aprender o formato sem gravar dados.
- Em `off` ele só responde 200 e não faz nada.

## Opcional: classes de código de barras

Os aumentos só são liberados no relatório para produtos com **um** código de barras conferido. A lista fica no Redis, na chave `facilita:stock-robot:classes`, no formato `{"<codigo Hiper>": "um_ean" | "sem_ean_comercial" | ...}`. Ela pode ser gerada de `hiper-barras-por-codigo.json`. Sem essa lista, os aumentos aparecem como "código de barras ainda não conferido". As reduções não dependem dela.

## Testes

```powershell
node --test tests/hiper-panel.test.mjs tests/stock-robot.test.mjs tests/hiper-webhook.test.mjs tests/matriz-filial.test.mjs tests/stock-increase.test.mjs
```

Os testes usam dados falsos e não acessam a rede.
