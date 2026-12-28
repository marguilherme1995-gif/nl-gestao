# Matriz de permissões e testes — fase 2.1

**Cinco perfis aprovados.** Administrador Geral (`super_admin`), Administrador (`admin`), Financeiro (`financeiro`), Encarregado (`encarregado`) e Operador (`operador`). O cargo não concede perfil. Os limites aprovados estão na [arquitetura de acesso](arquitetura-acesso.md). Os poderes do Administrador Geral e os limites definidos pelo proprietário são requisitos. Os demais detalhes, incluindo o fluxo de revisão, são propostas. O perfil administrador da aplicação não equivale a proprietário do banco.

## Como ler

Cada célula define o alcance máximo proposto, sujeito a autorização vigente, MFA, campos liberados e modo de operação. **Não** significa bloqueado. Uma célula marcada **Extra** começa negada e precisa de concessão específica, justificada, aprovada e temporária. Qualquer ação omitida fica negada.

- **Integral** abrange toda a empresa dentro da aplicação. Exige MFA, reautenticação para atos críticos e preservação do histórico. O Administrador Geral pode lançar em qualquer modo, com executor válido e justificativa em intervenção excepcional. Não há dispensa de RLS, do registro de autoria ou da separação de funções.
- **Administração** abrange gestão delegada de contas comuns e cadastros, sem poder sobre contas administrativas, catálogo de permissões ou modos. Não concede acesso irrestrito a registros financeiros ou de auditoria.
- **Financeiro** limita-se às unidades financeiras atribuídas e à informação mínima necessária à conciliação.
- **Obra** exige que o encarregado responda pela obra, equipe e período em questão.
- **Vínculo** exige que o operador esteja autorizado para a máquina. **Próprio** acrescenta a condição de ser o executor do fato. Nenhuma exceção permite finanças ou outra máquina ao operador.

## Ações por recurso

| Ação | Administrador Geral | Administrador | Financeiro | Encarregado | Operador |
| --- | --- | --- | --- | --- | --- |
| Consultar a própria conta e encerrar sessão | Integral | Sim | Sim | Sim | Sim |
| Convidar, inativar ou revogar sessões de terceiros | Integral | Administração | Não | Não | Não |
| Propor mudança de perfil, exceção ou modo | Integral | Administração | Não | Solicitar para a obra | Não |
| Aprovar mudança de acesso ou modo | Revisor independente | Não | Não | Não | Não |
| Consultar funcionários | Integral | Cadastro mínimo | Identificação para conciliação | Equipe da obra | Próprio cadastro mínimo |
| Cadastrar, editar e inativar máquinas | Integral | Administração | Não | Não | Não |
| Consultar identificação e situação da máquina | Integral | Empresa | Identificação para conciliação | Obra | Vínculo |
| Atribuir ou encerrar vínculo | Integral | Administração | Não | Extra na obra | Não |
| Consultar horímetro e abastecimentos sem valores | Integral | Empresa | Dados de conciliação | Obra | Próprio e última leitura autorizada |
| Lançar horímetro | Integral | Não | Não | Obra e modo | Próprio e modo |
| Lançar litros de combustível | Integral | Não | Não | Obra e modo | Próprio e modo |
| Informar ocorrência ou inspeção | Integral | Não | Não | Obra e modo | Próprio e modo |
| Planejar e concluir manutenção sem custos | Integral | Extra | Não | Obra | Não |
| Consultar manutenção | Integral | Empresa | Custos autorizados | Obra | Alertas operacionais do vínculo |
| Solicitar correção operacional | Integral | Empresa | Não | Obra | Próprio |
| Propor nova versão de fato operacional | Integral com histórico | Extra | Não | Obra | Não |
| Aprovar retificação operacional | Revisor independente | Revisor independente | Não | Extra na obra, independente | Não |
| Ver obra e instruções da locação | Integral | Empresa | Unidade | Obra | Instrução da máquina vinculada |
| Gerir clientes, obras e contratos sem valores | Integral | Administração | Não | Não | Não |
| Ver valores contratuais, custos e rentabilidade | Integral | Extra financeiro | Unidade | Não | Não |
| Criar títulos, registrar baixa ou propor estorno | Integral | Não | Unidade | Não | Não |
| Aprovar estorno ou reabertura financeira | Revisor independente | Extra financeiro | Extra na unidade | Não | Não |
| Consultar caixa e indicadores financeiros | Integral | Extra financeiro | Unidade | Não | Não |
| Consultar indicadores operacionais | Integral | Empresa | Conciliação mínima | Obra | Próprios, sem totais da obra |
| Enviar fotos operacionais | Integral | Não | Não | Obra e modo | Próprio e modo |
| Abrir anexo operacional | Integral | Empresa | Não | Obra | Próprio ou instrução liberada no vínculo |
| Abrir comprovante financeiro ou nota com preço | Integral | Extra financeiro | Unidade | Não | Não |
| Exportar dados em lote | Integral | Extra por domínio | Extra na unidade | Não | Não |
| Consultar histórico de negócio | Integral | Mesmo alcance da leitura | Unidade | Obra | Próprio no vínculo atual |
| Consultar eventos de segurança e acessos negados | Integral | Extra de auditoria | Não | Não | Não |
| Alterar ou apagar fatos originais e trilhas | Não | Não | Não | Não | Não |
| Conceder ou revogar privilégios administrativos | Integral para terceiros | Não | Não | Não | Não |
| Configurar modo descentralizado, centralizado ou híbrido | Integral | Não | Não | Não | Não |
| Gerir configurações gerais e catálogo de permissões | Integral | Não | Não | Não | Não |
| Excluir ou desativar o último Administrador Geral ativo por via ordinária | Não | Não | Não | Não | Não |
| Ignorar MFA, dispensar reautenticação crítica ou desativar auditoria | Não | Não | Não | Não | Não |

**Separação de funções.** Em aprovações críticas, bloquear solicitante, autor original, proponente e beneficiário como aprovadores do próprio caso. O administrador comum pode encaminhar pedidos, mas não conceder privilégios administrativos. Para o titular único, aplicar o procedimento de confirmação independente descrito na [arquitetura de acesso](arquitetura-acesso.md). A sucessão exige substituto ativo e verificado. Um incidente admite bloqueio imediato de segurança com recuperação assistida.

**Limites de conteúdo.** Para operador, propor código, modelo, situação, instruções, leitura autorizada, horas e litros pertinentes. Omitir preço unitário, total, dados bancários, folha, margem, arquivos fiscais e dados pessoais de colegas. A autoria por um encarregado não permite a ele consultar uma obra depois da perda de escopo. Anexo com conteúdo misto deve receber a classificação mais restritiva até revisão.

## Cenários de aceitação futuros

Dados fictícios. O operador O1 está na máquina M1 da obra A. O2 está na M2 da obra B. E1 responde pela obra A. F1 atua na unidade financeira A. A1 e A2 são administradores comuns distintos. G1 é Administrador Geral. Salvo indicação, contas e vínculos estão ativos, com MFA válido e período aberto.

| ID | Ação e condição | Resultado esperado |
| --- | --- | --- |
| T01 | Visitante ou conta sem perfil acessa painel privado ou banco | Negar dados e pedir autenticação ou autorização conforme o caso |
| T02 | O1 consulta M1 e tenta abrir M2 por identificador, lista e download | Exibir só M1 autorizada, sem confirmar a existência de M2 |
| T03 | O1 lança leitura própria de M1 pelo celular no modo direto | Aceitar uma vez, registrar O1 nos dois papéis e vincular evento de auditoria |
| T04 | O1 declara O2 como executor ou envia outro autor, obra ou custo | Rejeitar campos indevidos e preservar o estado anterior |
| T05 | O1 abre finanças por URL, consulta direta, gráfico, arquivo ou exportação | Nenhum valor ou subtotal no conteúdo, no cache ou na resposta de rede |
| T06 | E1 registra por O1 em A e tenta registrar por O2 em B | Aceitar o primeiro com E1 como autor e O1 como executor. Negar o segundo |
| T07 | Trocar para centralizado durante preenchimento de O1 | Recusar envio antigo. Permitir novo envio de E1 após revalidação |
| T08 | Híbrido permite leitura direta e reserva abastecimento | O1 lança horímetro, não lança litros. E1 lança litros |
| T09 | Encerrar vínculo de O1 no instante T, com token ainda válido | Recusar leitura e gravação a partir de T, inclusive registro retroativo. Preservar fatos anteriores |
| T10 | E1 tenta registrar por operador sem vínculo na data do fato ou em período fechado | Negar ambos. Exigir fluxo de revisão para período fechado |
| T11 | F1 consulta caixa de A, tenta consultar B ou lançar horas | Somente caixa de A permitido |
| T12 | A1 tenta conceder a si acesso extra ou atribuir finanças a O1 | Negar inclusive por chamada direta. G1 pode aprovar solicitação válida para terceiro |
| T13 | Conta com senha válida sem MFA tenta exportar ou abrir dados | Permitir só conclusão da autenticação, recuperação ou saída |
| T14 | Revogar sessão, inativar funcionário ou remover atribuição durante uso | Próxima operação protegida negada com token antigo. Reativação não reabre sessões antigas |
| T15 | F1 sai e O1 entra no mesmo aparelho, usa voltar, pré-carregamento e nova aba | Sem dados de F1. Nova requisição usa somente o escopo de O1 |
| T16 | E1 propõe corrigir leitura que lançou e tenta aprová-la | Negar autoaprovação. A2 independente aprova. Histórico preserva autores, motivo e versões |
| T17 | F1 propõe estorno e tenta aprová-lo | Negar. Segundo revisor habilitado pode aprovar lançamento compensatório vinculado |
| T18 | Repetir envio móvel e enviar duas correções da mesma versão | Não duplicar fato. Recusar versão superada e exigir revisão |
| T19 | Consultar documento sensível, exportar ou consultar a própria auditoria | Exigir permissão de cada ação e registrar consulta, finalidade e alcance sem conteúdo bruto |
| T20 | Falhar gravação da auditoria, provocar recusa ou tentar editar a trilha | Reverter mutação sem trilha, bloquear leitura crítica sem registro, preservar recusa fora da transação e negar edição |
| T21 | Recuperar senha ou perder segundo fator | Resposta sem revelar cadastro. Fator antigo não é dispensado por troca de senha. Validar recuperação assistida e revogação |
| T22 | Vencer retenção com e sem preservação legal, depois restaurar backup | Suspender descarte só dos itens protegidos. Reaplicar expurgos antes de liberar a restauração |
| T23 | Alterar cargo para encarregado administrativo ou usar nome ou e-mail semelhante ao titular | Nenhum perfil concedido automaticamente. Atribuição continua vinculada à conta verificada |
| T24 | Iniciar com autorização válida e MFA, depois repetir ou concorrer com outra solicitação | Uma única ativação e um evento de sucesso. Recusas registradas. Não reabrir inicialização após perda do titular |
| T25 | G1 abre operações, finanças e auditoria de toda a empresa e exporta após novo desafio | Permitir no escopo da N&L, registrar a consulta sensível e a exportação, sem fornecer credenciais técnicas |
| T26 | G1 sem MFA ou com confirmação crítica expirada, alterada ou reutilizada | Bloquear dados sem MFA e negar ação crítica sem confirmação válida, mesmo com sessão AAL2 |
| T27 | A1 tenta promover a si ou terceiro, editar catálogo, retirar fator de G1 ou usar exceção administrativa | Negar em todos os canais, manter permissões e registrar tentativa |
| T28 | G1 concede e depois revoga privilégio administrativo de terceiro com revisão e reautenticação | Registrar autor, destinatário, antes e depois. Sessões antigas não conservam nem adquirem acesso |
| T29 | Remover, suspender, desvincular ou rebaixar o único titular, mesmo com convite pendente, ou retirar dois titulares simultaneamente | Bloquear qualquer alteração ordinária que deixe zero ativos. Aceitar substituição somente após sucessor verificado |
| T30 | G1 tenta apagar, editar ou desativar a auditoria, inclusive em configurações gerais | Negar e preservar evidência independente. Permitir retificação de negócio pelo fluxo de versões |
| T31 | Comprometimento do único titular ou perda de MFA no provedor | Bloquear uso, revogar sessões e alertar. Exigir recuperação independente, sem promoção automática nem reabertura da inicialização |
| T32 | G1 configura cada um dos três modos após confirmação e tenta alterar uma permissão com a trilha indisponível | Registrar cada mudança de modo e preservar fatos anteriores. Recusar alteração sem evidência durável |

Executar por interface, servidor e acesso direto com identidade comum, conforme a superfície disponível. Cobrir também papéis sem concessão, concessões expiradas e conflitos de escopo. Em consultas, RLS pode devolver conjunto vazio. Conferir ausência de linhas, campos e contagens indevidas. Em mutações negadas, conferir ausência de efeito de negócio e avaliar a evidência prevista na [arquitetura de auditoria](arquitetura-auditoria.md). Registrar versão da política, canal, resultado e evidência sanitizada. Nenhum cenário foi executado nesta fase.
