# Dicionário de dados proposto — fase 2.3.1

Ler com o [modelo e diagrama](modelagem-banco.md). As definições descrevem o desenho a validar. Não são migrações. Todas as relações são privadas, exceto a referência externa gerenciada pelo Auth. Nenhum nome de pessoa, segredo ou identificador real é necessário.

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
| cadastro.funcionarios | matricula text, nome, situacao, versao | U de matricula por empresa. Situação propositiva ativo, suspenso ou inativo. Índice por empresa e situação |
| cadastro.historico_cargos | funcionario_id → funcionarios, cargo_id → cargos, vigencia | Impedir duplicidade temporal do mesmo par. Simultaneidade de cargos distintos a validar |
| cadastro.unidades | codigo, nome, ativo boolean | U de codigo. Referência mínima para escopo financeiro |
| cadastro.obras | codigo, nome, fuso text, ativo boolean, versao | U de codigo. Validar fuso IANA. Associação com unidade depende da regra comercial |
| cadastro.maquinas | codigo, ativo boolean, versao | U de codigo. Identificador interno estável, sem impor número de série ou placa |
| acesso.contas | funcionario_id → funcionarios, auth_user_id? → auth.users.id, situacao, verificada_em?, mfa_confirmado_em?, versao_acesso bigint | U de funcionario_id e U global de auth_user_id preenchido. Estados pendente, ativa, bloqueada, inativa. Versão positiva. Conta ativa exige identidade e verificação. Por funcionário, zero ou uma conta durante cadastro e uma no uso |
| acesso.sessoes | conta_id → contas, sessao_auth_id UUID, versao_acesso bigint, admitida_em, ultima_atividade_em, expira_em, revogada_em? | U global de sessao_auth_id. Índice por conta e expiração para sessões sem revogação. Expiração após admissão. Rejeitar versão antiga e revogação. Não guardar tokens |

A conta é o perfil **individual** da aplicação. A atribuição de perfil **de acesso** é separada. Referenciar apenas a [PK gerenciada do Auth](https://supabase.com/docs/guides/auth/managing-user-data). Propor bloquear exclusão da identidade enquanto referenciada. Para descarte autorizado, primeiro inativar, revogar, registrar a desvinculação e retirar a referência por fluxo controlado. Preservar o ID local de autoria. Não reciclar contas. Validar impacto desse bloqueio na administração do Auth antes de migrar. A referência de sessão é lógica, sem FK à tabela transitória do provedor. Confirmação histórica de MFA não substitui verificação atual nem reautenticação.

## Catálogos, autorização e governança

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| acesso.perfis | codigo, nome | U global de codigo. Cinco códigos iniciais do modelo. Não usar ordem numérica para herança |
| acesso.permissoes | codigo, recurso text, acao text, critica boolean | U global de codigo e de (recurso, acao). Separar ler, exportar, corrigir, conceder e aprovar |
| acesso.perfil_permissao | perfil_id → perfis, permissao_id → permissoes, padrao boolean, delegavel boolean | U global do par. Ausência proíbe. Linha desligada por padrão só admite liberação se delegável. Catálogo global é limite técnico controlado por versão, sem edição direta entre empresas |
| acesso.escopos | tipo text, unidade_id? → unidades, obra_id? → obras | Empresa sem alvo adicional, unidade somente com unidade, obra somente com obra. Três unicidades parciais por tipo e alvo, inclusive uma raiz por empresa. Sem herança automática entre unidade e obra |
| acesso.decisoes | tipo text, alvo_conta_id? → contas, solicitante_id? → contas, revisor_id? → contas, referencia_externa? text, motivo, estado, decidida_em?, validade_ate?, consumida_em?, contexto jsonb | Estados pendente, aprovada, recusada ou cancelada. U de referência externa presente. Índice por estado e criação. Contexto restrito ao escopo, ato, versão e parâmetros aprovados, sem credenciais. Ver regras abaixo |
| acesso.atribuicoes | conta_id → contas, perfil_id → perfis, escopo_id → escopos, decisao_id → decisoes, vigencia, situacao, versao | Impedir sobreposição habilitada da mesma conta, perfil e escopo. Índices por conta e situação e por empresa, perfil e situação para verificar titulares |
| acesso.excecoes | atribuicao_id → atribuicoes, permissao_id → permissoes, efeito text, decisao_id → decisoes, vigencia, motivo | Efeito permitir ou negar. Fim finito, contido na atribuição. Impedir sobreposição do mesmo par. Validar delegabilidade e proibições na transação |

Propor atribuição habilitada, suspensa ou encerrada. Bloquear reativação conflitante. Exigir escopo de empresa para Administrador Geral. Proibir perfil operador combinado com papéis incompatíveis, inclusive em intervalos futuros. Permissão administrativa de editar a política da empresa deve respeitar o catálogo permitido e gerar decisão. Não permitir exceção que contorne limites fixos. Se houver múltiplas empresas, validar se será necessária política própria por empresa além das exceções individuais.

Vincular a decisão à ação exata. Exigir solicitante e, onde aplicável, revisor distinto e independente do beneficiário. Aceitar ausência de conta interna apenas com autorização institucional rastreável em provisionamento ou recuperação prevista. Exigir identidade alvo em concessões de conta. Conferir aprovação, prazo, parâmetros e uso único sob bloqueio. Um lote indivisível pode fundamentar várias linhas, mas não reutilizar a autorização em nova transação. Registrar no evento o autor efetivo da execução. Não usar JSON para substituir FKs ou conceder acesso.

## Operação e vínculo

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| operacao.tipos_evento | codigo, nome | U global de codigo. Exemplos de categorias são horímetro e abastecimento |
| operacao.lotacoes | maquina_id → maquinas, obra_id → obras, vigencia, versao | Impedir duplicidade do mesmo par no período. Índices por máquina e por obra com vigência. Exclusividade entre obras depende de aprovação |
| operacao.vinculos | funcionario_id → funcionarios, lotacao_id → lotacoes, concedido_por → contas, vigencia, versao | Vigência contida na lotação. Sem sobreposição do mesmo par. Índices por funcionário e por lotação. Não atribui perfil por si só |
| operacao.regras_modo | obra_id → obras, tipo_evento_id → tipos_evento, modo text, responsavel_direto? text, vigencia, versao, decisao_id → decisoes | U de (obra, tipo, versão). Sem sobreposição para obra e tipo. Modo descentralizado, centralizado ou híbrido. No híbrido indicar operador ou encarregado para esse tipo. Nos outros, derivar do modo e deixar o campo ausente |

Uma lotação identifica a máquina e a obra sem repetir campos no vínculo. Encerrá-la exige verificar vínculos dependentes na mesma transação. Trocar de obra cria outra lotação. A referência da regra usada no envio fica no futuro fato. Não abrir linhas fictícias de frota ou de operação para instalar a fundação.

## Auditoria

| Relação | Campos específicos | Invariantes e índices adicionais |
| --- | --- | --- |
| auditoria.eventos | ocorrido_em, correlacao_id UUID, origem text, evento_externo_id? text, ator_id? → contas, executor_id? → funcionarios, decisao_id? → decisoes, acao text, resultado text, recurso text, alvo_id? UUID, versao_alvo? bigint, motivo? text, detalhes jsonb | U parcial de (origem, evento_externo_id) quando presente. Índices por empresa e instante, ator e instante, recurso e alvo, correlação. Resultado controlado por categoria. Somente acréscimo por via confiável |
| auditoria.entregas | evento_id → eventos, estado, tentativas integer, proxima_em?, entregue_em? | U de evento_id para um destino inicial. Contador não negativo. Índice parcial de próximas tentativas pendentes. Estado pendente, entregue ou falha. Alterar entrega nunca altera evidência |

Ator obrigatório para ação humana identificada, executor obrigatório para lançamento de operação. Quem lança pode diferir de quem operou. Uma negativa anterior à identificação da empresa fica no coletor de segurança segregado até haver atribuição confiável. Não inventar empresa ou autor. O par recurso e alvo é referência histórica lógica a recursos heterogêneos. Nos fatos futuros usar FKs reais para autor, executor, registro original, revisão e vínculo. Registrar diferenças mínimas por campos permitidos, sem senhas, tokens, anexos ou payload completo. Proteger também as referências de correlação.

## Estratégia de integridade e escala

- PK e unicidade já fornecem índices. Avaliar índices no lado referenciador das FKs para junções, revogação e verificação de remoção. Priorizar prefixo empresa_id nas consultas locais. Evitar índices duplicados. Medir com volume fictício representativo antes de particionar auditoria.
- Para não sobreposição, avaliar exclusão por igualdade das chaves e interseção de intervalos com GiST e suporte de `btree_gist`. Confirmar versão e disponibilidade no ambiente antes de escolher. Alternativa é serializar por chave estável e revalidar intervalos sob bloqueio. Unicidade simples não detecta sobreposição.
- Restrições por linha garantem domínio e coerência local. Regras entre linhas ou tabelas, como último titular, vínculos contidos e proibição de autoaprovação, exigem operação transacional protegida em todos os caminhos de escrita. Ver [restrições do PostgreSQL](https://www.postgresql.org/docs/current/ddl-constraints.html) e [intervalos e exclusão](https://www.postgresql.org/docs/current/rangetypes.html).
