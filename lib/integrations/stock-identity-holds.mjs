// A correct catalogue EAN does not prove that a mixed physical stock is segregated.
// Remove a hold only after recording the physical/model reconciliation evidence.
const etapa5 = 'outputs/correcoes-produtos-2026-11-01-etapa5';
const identidadesEtapa6 = 'outputs/correcoes-produtos-2026-11-01-etapa6/novos/pesquisa.json';
const etapa2 = 'outputs/correcoes-produtos-2026-10-31-etapa2/identidades';

export const STOCK_IDENTITY_HOLDS = Object.freeze({
  'HIPER-CAIXA-6119': Object.freeze({
    reason: 'estoque_fisico_B102_W102_sem_segregacao_confirmada',
    observedAt: '2026-10-31',
    evidence: 'outputs/correcoes-produtos-2026-10-31-etapa2/identidades/patches-primeiros-resolvidos.json',
    detail: 'O anúncio e a foto são W102; o nome Hiper B/W102 pode reunir modelos diferentes. Corrigir EAN não autoriza copiar o saldo físico agregado.'
  }),
  'HIPER-CAIXA-8435': Object.freeze({
    reason: 'cor_300_ou_500_na_mesma_ficha',
    observedAt: '2026-11-01', evidence: etapa5 + '/fotos-b/hiper-conflitos-3.json',
    detail: 'A referência AD104-500 e o GTIN tributável indicam 500. O nome e o código de venda indicam 300. Conferir cor e unidades disponíveis por apresentação.'
  }),
  'HIPER-CAIXA-8437': Object.freeze({
    reason: 'grade_adversa_ean_do_anuncio_com_tom_conflitante',
    observedAt: '2026-10-31', evidence: etapa2 + '/plano-contencao-8437.json',
    detail: 'O anúncio 300 e a grade do cadastro Hiper 350 não permitem vincular o saldo à cor anunciada. Conferir GTIN, referência e quantidade por cor na loja.'
  }),
  'HIPER-CAIXA-10984': Object.freeze({
    reason: 'estoque_fenzza_FZ27009_FZ27010_sem_segregacao',
    observedAt: '2026-11-01', evidence: etapa5 + '/fotos-a/plano-medidas.json',
    detail: 'A ficha reúne dois EANs associados a FZ27009 e FZ27010 e seis tons. Medidas de envio iguais não identificam a cor nem a quantidade disponível por referência.'
  }),
  'HIPER-CAIXA-11789': Object.freeze({
    reason: 'po_luisance_boxes_03_04_05_sem_vinculo_unitario',
    observedAt: '2026-11-01', evidence: etapa5 + '/fotos-b/propostas-meta.json',
    detail: 'A ficha Hiper tem quatro GTINs de venda. Três correspondem a boxes de 12 em cores 03, 04 e 05. Conferir o GTIN de cada unidade e a unidade de medida do saldo.'
  }),
  'HIPER-CAIXA-9255': Object.freeze({
    reason: 'base_playboy_kit_seis_ou_unidade_sem_vinculo',
    observedAt: '2026-11-01', evidence: etapa5 + '/fotos-b/propostas-meta.json',
    detail: 'O EAN de venda também identifica uma oferta de seis bases Start. Há segundo GTIN na mesma ficha. Conferir unidade de venda, cor do frasco e quantidades reais.'
  }),
  'HIPER-CAIXA-8243': Object.freeze({
    reason: 'bruma_dapop_DP2193_DP2349_sem_segregacao',
    observedAt: '2026-11-01', evidence: etapa5 + '/fotos-b/propostas-meta-conflitos.json',
    detail: 'A ficha de referência DP2193 reúne EANs associados a DP2193 e DP2349. Conferir modelo impresso e quantidade de cada apresentação.'
  }),
  'HIPER-CAIXA-4851': Object.freeze({
    reason: 'paleta_luisance_L9050_L3266_em_conflito',
    observedAt: '2026-11-01', evidence: etapa5 + '/fotos-b/propostas-meta-conflitos.json',
    detail: 'A referência da ficha é L9050, mas o EAN de venda aparece na paleta Heat L3266. Conferir a referência na unidade antes de vincular seu saldo.'
  }),
  'HIPER-CAIXA-9329': Object.freeze({
    reason: 'refil_latika_bege_claro_FPS27_FPS30_sem_segregacao',
    observedAt: '2026-11-01', evidence: identidadesEtapa6,
    detail: 'A ficha contém 7898555603400 (FPS 27) e 7898750071325 (FPS 30). Conferir o GTIN no cartucho e a quantidade de cada geração.'
  }),
  'HIPER-CAIXA-9331': Object.freeze({
    reason: 'refil_latika_bege_medio_FPS27_FPS30_sem_segregacao',
    observedAt: '2026-11-01', evidence: identidadesEtapa6,
    detail: 'A ficha contém 7898555603424 (FPS 27) e 7898750071332 (FPS 30). Conferir o GTIN no cartucho e a quantidade de cada geração.'
  }),
  'HIPER-CAIXA-11351': Object.freeze({
    reason: 'primer_soft_skin_unidade_do_segundo_gtin_sem_confirmacao',
    observedAt: '2026-11-01', evidence: identidadesEtapa6,
    detail: '7897840304787 identifica a bisnaga unitária. A ficha também contém 7897840308860; há indício de box com 24, ainda sem confirmação física. Conferir a unidade de venda e segregar o saldo.'
  }),
  'HIPER-CAIXA-12875': Object.freeze({
    reason: 'love_rain_lr4504_sem_saldo_por_tom', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novas-make/familias-neutras.json',
    detail:'LR4504 identifica a caneta, mas um único código Hiper cobre tonalidades sem estoque separado. Rascunho sem variante confirmada.'
  }),
  'HIPER-CAIXA-9697': Object.freeze({
    reason: 'city_girls_cg352_preta_marrom_sem_saldo_segregado', observedAt:'2026-11-02',
    evidence:'outputs/correcoes-produtos-2026-11-02-etapa8-pesquisa/cobertura-a/resultado.json',
    detail:'A família CG352 tem versões preta e marrom e a ficha Hiper reúne os códigos comerciais. O fiscal 7908644405102 não identifica uma unidade. Não distribuir o saldo antes da contagem física por EAN.'
  }),
  'HIPER-CAIXA-7179': Object.freeze({
    reason:'melu_codigo_de_venda_identifica_display_48', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/edicoes-ruby.json',
    detail:'O GTIN de venda 7898671426433 identifica o box de 48 batons. A ficha online não tem vínculo do tom nem do saldo unitário com as barras individuais.'
  }),
  'HIPER-CAIXA-12010': Object.freeze({
    reason:'game_on_nome_interno_compartilhado', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novas-make/revisao-duas/12010-conclusao.json',
    detail:'O GTIN e a referência identificam Elf, enquanto o nome interno Fairy se repete em três fichas. Conferir a unidade física antes de disponibilizar saldo.'
  }),
  'HIPER-CAIXA-12908': Object.freeze({
    reason: 'sarahs_s6771_sem_combinacao_confirmada', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novas-make/familias-neutras.json',
    detail:'O S6771 é um kit labial de três itens. Não é possível atribuir o saldo a uma combinação de cores do cartucho.'
  }),
  'HIPER-CAIXA-10764': Object.freeze({
    reason:'ruby_anjo_ra49910_versao_sem_foto_unitaria', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novos-acessorios/familias-sem-foto.json',
    detail:'O RA-499-10 na foto do varejo tem outro GTIN. Confirmar a apresentação antes de liberar o estoque do pincel.'
  }),
  'HIPER-CAIXA-12635': Object.freeze({
    reason:'new_show_6d_mink_gtin_compartilhado', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novos-acessorios/familias-sem-foto.json',
    detail:'Cartelas New Show com o mesmo GTIN têm comprimentos e configurações diferentes; não repartir o saldo entre elas.'
  }),
  'HIPER-CAIXA-5534': Object.freeze({
    reason:'real_love_rlcl008_sem_desenho', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novos-acessorios/familias-reallove.json',
    detail:'A família RLCL-008 reúne cartelas com diferentes códigos 6D-xx. Conferir os desenhos físicos antes de distribuir o saldo.'
  }),
  'HIPER-CAIXA-5940': Object.freeze({
    reason:'real_love_ad1192_sem_desenho', observedAt:'2026-11-01',
    evidence:'outputs/correcoes-produtos-2026-11-01-etapa7/novos-acessorios/familias-reallove.json',
    detail:'O código da família AD1192 não determina o padrão dos fios ou a quantidade de cartelas de cada modelo.'
  }),
});

export const getStockIdentityHold = sku => STOCK_IDENTITY_HOLDS[String(sku || '')] || null;
