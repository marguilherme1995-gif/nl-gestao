# Dicionário de dados proposto — fase 2.3.1, revisado em 29/12/2026

Ler com o [modelo e diagrama](modelagem-banco.md). As definições descrevem o desenho a validar. Não são migrações. Todas as relações são privadas, exceto a referência externa gerenciada pelo Auth. Nenhum nome de pessoa, segredo ou identificador real é necessário. As relações da fundação permanecem propostas; as entidades dos módulos posteriores são apenas candidatas conceituais, não DDL ou autorização para migrá-las.

## Convenções de leitura

- PK é chave primária. FK é referência a outra relação. U indica unicidade. Campos obrigatórios por padrão. O sufixo ? indica possibilidade de ausência, sujeita às condições da linha.
- Cada relação local tem `id` UUID como PK gerada no banco e `criado_em` timestamptz do servidor, inclusive relações associativas. O nome curto de cada relação é único neste documento. Uma seta indica FK para a PK do destino, com tipo UUID salvo indicação contrária.
- Todas as relações locais, exceto empresas e os catálogos globais perfis, permissões, perfil_permissao e tipos_evento, têm `empresa_id` UUID FK para empresas. Para cada destino local com empresa, declarar também U(empresa_id, id). Toda referência entre relações com empresa inclui empresa_id dos dois lados para impedir cruzamento, inclusive com IDs válidos. Nas listas abaixo, U local inclui a empresa, salvo indicação de unicidade global.
- `codigo` é text normalizado, não vazio, estável e único no respectivo domínio. `nome`, `motivo`, `descricao` e demais rótulos são text com limite de tamanho a definir. Estados e modos são text com valores restritos por domínio. `versao` é bigint positivo para concorrência. Campos terminados em `_em` ou `_ate` são timestamptz, persistidos como instantes absolutos e exibidos no fuso da obra.
- `vigencia` é tstzrange com início finito obrigatório, intervalo não vazio, início incluído e fim excluído. Fim aberto permitido salvo exceção explícita. Acesso efetivo exige estado habilitado e instante contido no intervalo. Não gravar um indicador de vigência dependente do relógio. No encerramento, registrar motivo, instante e autor em evento protegido, fechar intervalo e conservar a linha. Mudanças de regra criam outra versão.
- Restringir remoção e troca de identificadores referenciados. Inativar em vez de excluir registros de negócio. Sem cascata da conta para funcionários, decisões, autoria ou trilha. Planejar descarte segregado conforme [retenção](arquitetura-auditoria.md), cuidando das referências antes de eliminar dados identificadores.

## Cadastro e identidade

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| cadastro.empresas | codigo, nome, inicializada_em?, versao | U global de codigo. Marca de inicialização só passa de ausente para preenchida. Linha de coordenação da autoridade |
| cadastro.cargos | codigo, nome, ativo boolean | U de codigo. Nenhuma FK para perfis |
| cadastro.funcionarios | matricula text, nome, situacao, versao | Cadastro de pessoa interna autorizável (incluindo titular/proprietário quando necessário; sem exigir vínculo empregatício fictício). U de matricula por empresa; estados propostos ativo, suspenso ou inativo. Terceiros não pertencem a esta relação. Índice por empresa e situação |
| cadastro.historico_cargos | funcionario_id → funcionarios, cargo_id → cargos, vigencia | Impedir duplicidade temporal do mesmo par. Simultaneidade de cargos distintos a validar |
| cadastro.unidades | codigo, nome, ativo boolean | U de codigo. Referência mínima para escopo financeiro |
| cadastro.obras | codigo, nome, fuso text, ativo boolean, versao | U de codigo. Validar fuso IANA. Unidade opcional na operação centralizada |
| cadastro.maquinas | codigo, ativo boolean, versao | U de codigo. ID técnico independente. Código permanente da empresa ou, na ausência de padrão próprio, sequência a partir de `NL-001`. Placa, série, marca e modelo são complementares |
| acesso.contas | funcionario_id → funcionarios, auth_user_id? → auth.users.id, situacao, verificada_em?, mfa_confirmado_em?, versao_acesso bigint | U de funcionario_id e U global de auth_user_id preenchido. Estados pendente, ativa, bloqueada, inativa. Versão positiva. Conta ativa exige identidade e verificação. Por funcionário, zero ou uma conta durante cadastro e uma no uso |
| acesso.sessoes | conta_id → contas, sessao_auth_id UUID, versao_acesso bigint, admitida_em, ultima_atividade_em, expira_em, revogada_em? | U global de sessao_auth_id. Índice por conta e expiração para sessões sem revogação. Expiração após admissão. Rejeitar versão antiga e revogação. Não guardar tokens |

A conta é o perfil **individual** da aplicação. A atribuição de perfil **de acesso** é separada. Referenciar apenas a [PK gerenciada do Auth](https://supabase.com/docs/guides/auth/managing-user-data). Propor bloquear exclusão da identidade enquanto referenciada. Para descarte autorizado, primeiro inativar, revogar, registrar a desvinculação e retirar a referência por fluxo controlado. Preservar o ID local de autoria. Não reciclar contas. Validar impacto desse bloqueio na administração do Auth antes de migrar. A referência de sessão é lógica, sem FK à tabela transitória do provedor. Confirmação histórica de MFA não substitui verificação atual nem reautenticação.

## Catálogos, autorização e governança

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| acesso.perfis | codigo, nome | U global de codigo. Seis códigos aprovados na [matriz](matriz-permissoes.md), incluindo `proprietario`. `admin` e `financeiro` sem atribuições ou permissões operacionais até autorização futura. Não usar ordem numérica para herança |
| acesso.permissoes | codigo, recurso text, acao text, critica boolean | U global de codigo e de (recurso, acao). Separar ler, exportar, corrigir, conceder e aprovar |
| acesso.perfil_permissao | perfil_id → perfis, permissao_id → permissoes, padrao boolean, delegavel boolean | U global do par. Ausência proíbe. Linha desligada por padrão só admite liberação se delegável. Catálogo global é limite técnico controlado por versão, sem edição direta entre empresas |
| acesso.escopos | tipo text, unidade_id? → unidades, obra_id? → obras | Empresa sem alvo adicional, unidade somente com unidade, obra somente com obra. Três unicidades parciais por tipo e alvo, inclusive uma raiz por empresa. Sem herança automática entre unidade e obra |
| acesso.decisoes | tipo text, alvo_conta_id? → contas, solicitante_id? → contas, revisor_id? → contas, referencia_externa? text, motivo, estado, decidida_em?, validade_ate?, consumida_em?, contexto jsonb | Estados pendente, aprovada, recusada ou cancelada. U de referência externa presente. Índice por estado e criação. Contexto restrito ao escopo, ato, versão e parâmetros aprovados, sem credenciais. Ver regras abaixo |
| acesso.atribuicoes | conta_id → contas, perfil_id → perfis, escopo_id → escopos, decisao_id → decisoes, vigencia, situacao, versao | Impedir sobreposição habilitada da mesma conta, perfil e escopo. Índices por conta e situação e por empresa, perfil e situação para verificar titulares |
| acesso.excecoes | atribuicao_id → atribuicoes, permissao_id → permissoes, efeito text, decisao_id → decisoes, vigencia, motivo | Efeito permitir ou negar. Fim finito, contido na atribuição. Impedir sobreposição do mesmo par. Validar delegabilidade e proibições na transação |

Para substituição temporária, vincular a atribuição à obra e à decisão que identifica titular, substituto, responsável e motivo. Exigir início e fim definidos. O acesso expira pelo intervalo mesmo que a sessão continue aberta. A forma física desse vínculo ainda será detalhada.

Propor atribuição habilitada, suspensa ou encerrada. Bloquear reativação conflitante. Exigir escopo de empresa para Administrador Geral. Proibir perfil operador combinado com papéis incompatíveis, inclusive em intervalos futuros. Permissão administrativa de editar a política da empresa deve respeitar o catálogo permitido e gerar decisão. Não permitir exceção que contorne limites fixos. Se houver múltiplas empresas, validar se será necessária política própria por empresa além das exceções individuais.

Vincular a decisão à ação exata. Exigir solicitante e, onde aplicável à governança de privilégios, revisor distinto e independente do beneficiário. Não reutilizar decisoes de acesso como aprovação obrigatória de rotina operacional; registros de revisão operacional têm fluxo próprio. Em decisoes de acesso, aceitar ausência de conta interna somente com autorização institucional rastreável em provisionamento ou recuperação prevista; essa regra não exige conta do terceiro referenciado em fatos de operação. Exigir identidade alvo em concessões de conta. Conferir aprovação, prazo, parâmetros e uso único sob bloqueio. Um lote indivisível pode fundamentar várias linhas, mas não reutilizar a autorização em nova transação. Registrar no evento o autor efetivo da execução. Não usar JSON para substituir FKs ou conceder acesso.

## Operação e vínculo

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| operacao.tipos_evento | codigo, nome | U global de codigo. Exemplos de categorias são horímetro e abastecimento |
| operacao.lotacoes | maquina_id → maquinas, obra_id → obras, vigencia, versao | Impedir duplicidade do mesmo par no período. Índices por máquina e por obra com vigência. Localização/contratante e responsáveis históricos associados à lotação/serviço. Impedir lotações simultâneas da máquina em obras diferentes. Permitir transferência no mesmo dia em intervalos contíguos |
| operacao.vinculos | funcionario_id → funcionarios, lotacao_id → lotacoes, concedido_por → contas, vigencia, versao | Vigência contida na lotação. Sem sobreposição do mesmo par. Índices por funcionário e por lotação. Não atribui perfil por si só. Permitir vínculos simultâneos de um operador com várias máquinas e de uma máquina com vários operadores. Validar a execução separadamente |
| operacao.regras_modo | obra_id → obras, tipo_evento_id → tipos_evento, modo text, responsavel_direto? text, vigencia, versao, decisao_id → decisoes | U de (obra, tipo, versão). Sem sobreposição para obra e tipo. Modo descentralizado, centralizado ou híbrido. No híbrido indicar operador ou encarregado para esse tipo. Nos outros, derivar do modo e deixar o campo ausente |

Uma lotação identifica localização da máquina e obra sem repetir campos no vínculo. Serviços internos e locações externas distinguem regime e período. Terceiro é contratante/origem externa, nunca conta interna. Encerrá-la exige verificar vínculos dependentes na mesma transação. Trocar de obra cria outra lotação. A referência da regra usada no envio fica no futuro fato. Não abrir linhas fictícias de frota ou de operação para instalar a fundação.

## Auditoria

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| auditoria.eventos | ocorrido_em, correlacao_id UUID, origem text, evento_externo_id? text, ator_id? → contas, executor_id? → funcionarios, decisao_id? → decisoes, acao text, resultado text, recurso text, alvo_id? UUID, versao_alvo? bigint, motivo? text, detalhes jsonb | U parcial de (origem, evento_externo_id) quando presente. Índices por empresa e instante, ator e instante, recurso e alvo, correlação. Resultado controlado por categoria. Somente acréscimo por via confiável |
| auditoria.entregas | evento_id → eventos, estado, tentativas integer, proxima_em?, entregue_em? | U de evento_id para um destino inicial. Contador não negativo. Índice parcial de próximas tentativas pendentes. Estado pendente, entregue ou falha. Alterar entrega nunca altera evidência |

Ator obrigatório para ação humana identificada, executor interno obrigatório quando aplicável a serviço interno; em serviço por terceiro guardar origem externa da informação no fato, sem criar executor interno fictício. Quem lança pode diferir de quem operou. Uma negativa anterior à identificação da empresa fica no coletor de segurança segregado até haver atribuição confiável. Não inventar empresa ou autor. O par recurso e alvo é referência histórica lógica a recursos heterogêneos. Nos fatos futuros usar FKs reais para autor, executor, registro original, revisão e vínculo. Registrar diferenças mínimas por campos permitidos, sem senhas, tokens, anexos ou payload completo. Proteger também as referências de correlação.

## Extensão conceitual para módulos posteriores

**Requisitos confirmados; nomes físicos, tipos detalhados e cardinalidades são propostas.** Não incorporar estas relações automaticamente às primeiras migrações da fundação. Aplicar convenções de empresa, identificadores, vigência e autoria acima. Para valores, usar tipo decimal exato, precisão/escala e moeda a validar. Campos opcionais não permitem omitir dados exigidos quando o evento os requer.

| Entidade candidata / domínio | Campos conceituais | Invariantes |
| --- | --- | --- |
| cadastro.contratantes | codigo, nome, situação | Cadastro de contratante/terceiro sem conta Auth |
| operacao.servicos | lotacao_id, contratante_id?, contrato_id?, regime (interno/terceiro), vigencia, responsáveis | Regime registrado; responsabilidades temporais; validar contrato, obra e máquina. Impedir que uma máquina ou um operador execute serviços simultâneos. Permitir turnos distintos |
| operacao.medidores | maquina_id, identificador, vigencia, leitura_inicial? | Histórico de troca sem misturar escalas/medidores; regra de troca pendente |
| operacao.leituras | servico_id, medidor_id, autor_id, executor_id?, origem_externa?, lida_em?, data_ou_periodo_leitura, precisao_temporal, recebido_em, valor_horas, chave_envio, versao | Instante exato obrigatório para leitura interna; envio no mesmo dia da leitura para operador. Para terceiro, só informação disponível e documentada; não inventar horário/medição. Unicidade idempotente por conta e operação; correção sem sobrescrever original |
| operacao.revisoes_leitura | leitura_id, versao_anterior, valor_original, valor_corrigido, motivo, solicitante_id?, decidido_por?, autor_id, decidido_em?, estado, fechamento_id? | Operador solicita, encarregado decide; correção própria direta tem autor, motivo, data, sem aprovador fictício. Validar vizinhas e medidor; se fechado, ajustar por referência |
| operacao.ocorrencias | servico_id, maquina_id, tipo (inspeção/limpeza/defeito/ocorrência), descricao, ocorrido_em, autor_id, executor_id?, situação | Fotos/anexos privados; manter versões e autoria. Não expor dados pessoais desnecessários |
| operacao.abastecimentos | servico_id, maquina_id, ocorrido_em, litros, autor_id, fornecedor_tipo/id?, pagador_tipo/id?, responsabilidade_versao_id? | Quem registra, fornece e paga são dimensões distintas. Valor restrito se houver; combustível pago por terceiro não cria despesa N&L |
| operacao.regras_responsabilidade | maquina_id?, obra_id?, contrato_id?, vigencia, fornecedor, pagador, condições | Histórico de responsabilidade; precedência entre escopos a validar |
| operacao.manutencoes | maquina_id, ocorrencia_id?, tipo, vigencia, responsabilidade, motivo, autor_id, despesa_origem_id?, cobrança_origem_id? | Normal N&L; mau uso apurado e documentado. Custos e ressarcimentos são fatos distintos |
| locacoes.contratos | contratante_id, vigencia, situação, referência operacional | Correspondência com máquinas/períodos por relação associativa candidata; condições comerciais segregadas |
| financeiro.termos_contratuais | contrato_id, versao, vigencia, mensalidade, franquia_horas, tarifa_excedente, condições específicas | Versões não sobrepostas e histórico imutável. Não expor a encarregado ou operador |
| operacao.fechamentos | contrato_id, periodo, versao, autor_id, estado, fechado_em, fontes/versoes_leitura | Fechamento operacional direto no escopo, sem valores comerciais. Preservar fontes e lacunas explícitas; nunca substituir fechamento |
| operacao.ajustes_fechamento | fechamento_id, revisão_id, motivo, autor_id, registrado_em, diferença_operacional? | Referência original e correção; cálculo financeiro segregado, sem reabrir silenciosamente |
| financeiro.faturamentos | fechamento_id, termo_versao_id, competencia, horas_elegiveis?, valor?, estado, origem_id | Cálculo servidor; valor desconhecido/pendente não é zero. Preservar original, ajustes por origem única; sem inferir recebimento |
| financeiro.categorias | codigo, nome, natureza, categoria_pai_id?, ativa | Personalizáveis; impedir ciclos; natureza coerente; subcategorias opcionais |
| financeiro.centros_custo | codigo, nome, ativo | Opcional; não equivale à permissão de acesso nem exige máquina |
| financeiro.despesas_operacionais | autor_id, escopo, descricao, categoria_id, valor, ocorrido_em, maquina_id?, obra_id?, contrato_id?, centro_custo_id?, origem_id, versao | Encarregado lança/corrige próprias dentro do escopo e vê seus comprovantes necessários. Autor derivado no servidor; origem única para obrigação, sem duplicação. Financeiro geral não exposto |
| financeiro.titulos | natureza (receita/despesa/investimento/outra), origem_tipo/id?, categoria_id, valor_original, competencia, vencimento?, maquina_id?, obra_id?, contrato_id?, centro_custo_id?, estado | Sem vínculos operacionais obrigatórios; origem rastreável; separar contas a pagar/receber, faturamento e caixa. Não duplicar despesas operacionais ou custos compartilhados |
| financeiro.baixas | tipo (pagamento/recebimento), valor, ocorrido_em, autor_id, chave_envio, estado | Controle manual, sem vinculação bancária, credenciais, extratos ou execução de pagamentos |
| financeiro.alocacoes_baixa | baixa_id, titulo_id, valor_alocado | Permitir múltiplas baixas parciais; limitar somas e validar excedente conforme política pendente; conciliar pendência sem duplicar |
| financeiro.retificacoes_estornos | referencia ao fato/baixa/título, versões, motivo, valor original e corrigido/compensatório, autor_id, data | Imutabilidade do original; política de estorno financeiro a validar, distinta do lançamento direto de despesa |
| documentos.anexos | registro pai tipado, classe, chave_objeto privada, tipo, tamanho, hash?, autor_id, criado_em | Metadados e objeto protegidos por autorização do pai e classe. PK/FK tipadas por domínio; não expor URL público. Fotos, notas fiscais, recibos; anexo misto classificação mais restritiva |

Origem, executor, autor, solicitante e decisão são papéis distintos; o vínculo externo jamais concede acesso. Campos obrigatórios e modelagem de pagamentos, contratos, ajustes e rateios ainda exigem detalhamento no módulo respectivo. Para futura sincronização offline, preservar chave de envio e instante real, sem implementar armazenamento offline agora. Separar faturamento, resultado operacional, consolidado e fluxo de caixa em projeções com fórmula definida e fontes verificáveis; saldo calculado manualmente não é saldo bancário verificado.

## Estratégia de integridade e escala

- PK e unicidade já fornecem índices. Avaliar índices no lado referenciador das FKs para junções, revogação e verificação de remoção. Priorizar prefixo empresa_id nas consultas locais. Evitar índices duplicados. Medir com volume fictício representativo antes de particionar auditoria.
- Para não sobreposição, avaliar exclusão por igualdade das chaves e interseção de intervalos com GiST e suporte de `btree_gist`. Confirmar versão e disponibilidade no ambiente antes de escolher. Alternativa é serializar por chave estável e revalidar intervalos sob bloqueio. Unicidade simples não detecta sobreposição.
- Restrições por linha garantem domínio e coerência local. Regras entre linhas ou tabelas, como último titular, vínculos contidos e proibição de autoelevação/autoaprovação de privilégios, exigem operação transacional protegida em todos os caminhos de escrita. Ver [restrições do PostgreSQL](https://www.postgresql.org/docs/current/ddl-constraints.html) e [intervalos e exclusão](https://www.postgresql.org/docs/current/rangetypes.html).
