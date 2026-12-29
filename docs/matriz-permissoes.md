# Matriz de permissões e testes — fase 2.1, revisada em 29/12/2026

**Requisitos confirmados:** Administrador Geral (`super_admin`), proprietário executivo, encarregado (`encarregado`) e operador (`operador`) têm funções distintas. O proprietário consulta toda a operação e o financeiro, sem aprovações de rotina. Código executivo aprovado na fase 2.3.4, `proprietario`. Os perfis `admin` e `financeiro` ficam sem atribuições ou permissões operacionais até autorização futura. O cargo não concede perfil. Ver [arquitetura de acesso](arquitetura-acesso.md). Esta matriz é planejamento, não autorização já implementada.

## Como ler

Cada célula limita o alcance máximo, sujeito a autorização vigente, MFA, escopo, modo e projeções de campos. **Não** e omissões bloqueiam por padrão. **Proposta** e **Extra** começam negadas até validação e concessão expressa, justificada e limitada. As delegações dos papéis reservados são propostas, não requisitos confirmados.

- **Integral:** toda a empresa na aplicação, sem ignorar RLS, auditoria, MFA ou controles de privilégios.
- **Executiva:** leitura de operação e finanças em toda a empresa. Sem mutações de negócio, gestão de usuários, trilha de segurança ou exportação bruta por padrão (exportações executivas a validar).
- **Administração:** proposta de administração delegada de cadastros/contas comuns, sem administração de contas superiores ou catálogo.
- **Unidade:** proposta de escopo financeiro delegado, sem acesso geral por inferência.
- **Obra/escopo:** encarregado responsável pelo serviço, máquina e período autorizados. Operações de campo sem aprovação superior obrigatória.
- **Vínculo/próprio:** operador interno autorizado para máquina e serviço, executor do fato, sem valores financeiros. Terceiros não podem autenticar.

## Ações por recurso

| Ação | Administrador Geral | Proprietário executivo | Administrador (reservado) | Financeiro (reservado) | Encarregado | Operador |
| --- | --- | --- | --- | --- | --- | --- |
| Consultar própria conta, encerrar sessão | Sim | Sim | Sim | Sim | Sim | Sim |
| Convidar, inativar ou revogar sessões de terceiros | Integral | Não | Proposta: Administração | Não | Não | Não |
| Propor mudança de acesso ou modo | Integral | Não | Proposta: Administração | Não | Solicitar para escopo | Não |
| Conceder ou revogar privilégios administrativos | Integral para terceiros, controle crítico | Não | Não | Não | Não | Não |
| Configurar modos e catálogo de permissões | Integral, controle crítico | Não | Não | Não | Não | Não |
| Consultar funcionários | Integral | Executivo, mínimo necessário | Proposta: cadastro mínimo | Proposta: conciliação | Equipe no escopo | Próprio |
| Cadastrar, editar, inativar máquinas | Integral | Não | Proposta: Administração | Não | Não | Não |
| Consultar máquina, situação e localização | Integral | Executiva | Proposta: cadastro | Proposta: conciliação | Escopo | Vínculo |
| Atribuir ou encerrar vínculo operacional | Integral | Não | Proposta: Administração | Não | Extra no escopo, a validar | Não |
| Autorizar substituição temporária por obra e prazo | Integral, com motivo e histórico | Não | Não | Não | Não | Não |
| Consultar horímetro, litros e ocorrências | Integral | Executiva | Proposta: operação | Proposta: conciliação | Escopo | Próprio e leitura autorizada |
| Lançar horímetro interno | Integral | Não | Não | Não | Escopo e modo | Próprio e modo |
| Coletar/lançar leitura de terceiro | Integral | Não | Não | Não | Escopo, disponível no fechamento | Não |
| Lançar litros, inspeção, limpeza ou ocorrência com fotos | Integral | Não | Não | Não | Escopo e modo | Próprio e modo |
| Planejar e concluir manutenção operacional | Integral | Não | Extra | Não | Escopo | Não |
| Consultar manutenção | Integral | Executiva | Proposta: operação | Proposta: custo autorizado | Escopo, sem finanças gerais | Alertas do vínculo |
| Solicitar correção operacional | Integral | Não | Proposta: escopo | Não | Escopo | Próprio |
| Corrigir próprio registro operacional por nova versão | Integral | Não | Não | Não | Escopo, direto e auditado | Não |
| Decidir solicitação de correção do operador | Integral | Não | Não | Não | Escopo, sem aprovação superior | Não |
| Ajustar período fechado preservando fechamento original | Integral | Não | Não | Não | Ajuste operacional no escopo; sem valor comercial | Solicitar própria correção |
| Ver obra, contratante e instruções necessárias | Integral | Executiva | Proposta: Administração | Proposta: unidade | Escopo sem preços | Instrução autorizada |
| Gerir clientes, obras e contratos | Integral | Não | Proposta: cadastros sem valores | Não | Não | Não |
| Gerir versões comerciais e condições financeiras de contrato | Integral | Não | Não | Proposta: unidade | Não | Não |
| Fechar contrato operacionalmente | Integral | Não | Não | Não | Escopo, direto, resposta não monetária | Não |
| Consultar faturamento, preços contratuais, lucro, caixa, contas a pagar/receber | Integral | Executiva | Não | Proposta: Unidade | Não | Não |
| Lançar despesas operacionais com valores e comprovantes | Integral | Não | Não | Proposta: Unidade | Próprias no escopo, direto | Não |
| Consultar e retificar despesas operacionais próprias | Integral | Executiva (leitura) | Não | Proposta: Unidade | Próprias no escopo; retificação auditada, sem acesso à baixa financeira | Não |
| Criar/retificar títulos gerais, registrar baixas, recebimentos ou estornos | Integral, histórico e controle crítico conforme política | Não | Não | Proposta: Unidade | Não | Não |
| Consultar indicadores operacionais | Integral | Executiva | Proposta: operação | Proposta: conciliação | Escopo | Próprios sem totais não autorizados |
| Enviar/abrir anexo operacional | Integral | Executiva (leitura) | Proposta: operação | Não | Escopo | Próprio e instrução liberada, envio conforme modo |
| Abrir comprovante financeiro ou nota com preço | Integral | Executiva conforme classificação | Não | Proposta: Unidade | Somente próprios comprovantes operacionais autorizados, conteúdo mínimo | Não |
| Exportar dados em lote | Integral com reautenticação | Extra executivo a validar | Extra | Extra | Não | Não |
| Consultar histórico de negócio | Integral | Executiva | Proposta: mesmo escopo | Proposta: unidade | Escopo e despesas próprias autorizadas | Próprio no vínculo atual |
| Consultar eventos de segurança e acessos negados | Integral | Não | Extra a validar | Não | Não | Não |
| Alterar/apagar fato original, fechamento anterior ou trilha | Não | Não | Não | Não | Não | Não |
| Excluir/desativar último Administrador Geral por via ordinária | Não | Não | Não | Não | Não | Não |
| Ignorar MFA, autorização ou desativar auditoria | Não | Não | Não | Não | Não | Não |

**Separação de funções:** preservar revisão independente para concessões privilegiadas e recuperação institucional conforme [acesso](arquitetura-acesso.md). A regra antiga de autoaprovação não se aplica à autonomia operacional: encarregado registra, corrige próprios fatos/despesas e fecha diretamente, preservando evidências e sem aprovações da Direção ou Administrador Geral. Operador solicita correção; encarregado habilitado a decide. Política específica de estorno/reabertura financeira ainda a validar, não se confunde com fechamento operacional, nem condiciona o lançamento de despesa. Após fechamento, ajuste vinculado não altera o original nem habilita encarregado a editar faturamento ou baixa.

**Limites de conteúdo:** operador recebe apenas dados operacionais pertinentes e nunca preço, total, margem, dados bancários, folha ou documentos fiscais. Encarregado recebe os valores de seus próprios gastos operacionais no escopo; autoria não autoriza leitura após perda do escopo. Anexos mistos usam classificação mais restritiva até revisão. Não exibir funções não autorizadas na interface, nem transmitir campos escondidos ao navegador.

## Cenários de aceitação futuros

Dados fictícios. O operador O1 está na máquina M1 da obra A. O2 está na M2 da obra B. E1 responde pela obra A. F1 é um futuro financeiro delegado, provisoriamente na unidade A, e P1 é o proprietário executivo. A1 é administrador comum futuro; testes de delegação só se aplicam após validação. G1 é Administrador Geral. Salvo indicação, contas e vínculos estão ativos, com MFA válido e período aberto. Papéis delegados são cenários condicionais, não permissões concedidas.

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
| T10 | E1 tenta registrar por operador sem vínculo na data do fato ou em período fechado | Negar lançamento ordinário. Para período fechado, permitir somente ajuste autorizado com evidência e referência ao fechamento original |
| T11 | F1 consulta caixa de A, tenta consultar B ou lançar horas | Após delegação validada, somente caixa de A permitido |
| T12 | A1 tenta conceder a si acesso extra ou atribuir finanças a O1 | Negar inclusive por chamada direta. G1 pode aprovar solicitação válida para terceiro |
| T13 | Conta com senha válida sem MFA tenta exportar ou abrir dados | Permitir só conclusão da autenticação, recuperação ou saída |
| T14 | Revogar sessão, inativar funcionário ou remover atribuição durante uso | Próxima operação protegida negada com token antigo. Reativação não reabre sessões antigas |
| T15 | F1 sai e O1 entra no mesmo aparelho, usa voltar, pré-carregamento e nova aba | Sem dados de F1. Nova requisição usa somente o escopo de O1 |
| T16 | E1 corrige leitura que lançou e decide solicitação de O1 no escopo | Aceitar correção própria direta e aprovação da solicitação válida de O1, sem aprovação de G1. Histórico preserva autores, motivo e versões |
| T17 | F1 propõe estorno financeiro e tenta aprová-lo | Cenário de controle financeiro proposto: negar até definição da política de estornos e revisores; nunca sobrescrever original |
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
| T33 | P1 consulta operação e finanças gerais e tenta editar permissões, lançar ou aprovar rotina | Permitir visão executiva de toda a empresa, negar escrita e administração por padrão |
| T34 | E1 lança despesa operacional própria com preço e foto; tenta consultar caixa, faturamento, valores contratuais, gastos de outros autores e documentos fora do escopo | Aceitar lançamento direto e consulta ao próprio comprovante necessário. Negar finanças gerais e anexos não autorizados |
| T35 | E1 fecha mês de contrato de terceiro com leituras disponíveis | Aceitar fechamento direto conforme condições de completude definidas, sem criar leituras intermediárias e sem retornar preço, faturamento ou título |
| T36 | O1 lê ao fim do serviço e envia mais tarde no mesmo dia; E1 coleta leitura mensal de terceiro | Preservar instante real e instante de envio. Não exigir registro diário de terceiro |
| T37 | Corrigir leitura que já fundamentou fechamento e faturamento | Preservar leitura, fechamento e faturamento anteriores; criar ajuste referenciado e auditar, sem expor valor a E1 |
| T38 | O1 muda de máquina ou atua em serviços autorizados em máquinas distintas; tenta acessar serviço não autorizado | Validar vínculo por intervalo e ação; nenhuma vinculação permanente obrigatória |
| T39 | Terceiro tenta criar conta ou lançar horas | Negar; encarregado interno registra a leitura disponível com origem identificada |
| T40 | Combustível fornecido e pago pela contratante; outro abastecimento pago pela N&L | Registrar ambos operacionalmente; somente a obrigação da N&L integra despesas, uma vez |
| T41 | Despesa geral sem máquina e pagamentos parciais, com reenvio de comprovante | Aceitar vínculo opcional; reconciliar obrigação, baixas e pendência sem duplicidade |
| T42 | Consultar menus, pesquisa, RSC/HTML, cache, URL, download, notificações e API como O1 ou E1 | Não renderizar nem transmitir funções ou informações proibidas, inclusive agregados e documentos mistos |
| T43 | Passkey não suportada, perdida ou sem nível MFA comprovado; TOTP válido | Não dispensar MFA; alternativa TOTP e recuperação assistida; jamais solicitar PIN do aparelho |
| T44 | Avaria por mau uso documentada com cobrança/ressarcimento posterior | Separar ocorrência, responsabilidade, custo e eventual título/recebimento; nenhuma cobrança automática sem regra |
| T45 | Contrato reajustado, fechamento com versão anterior e recebimento parcial | Preservar termos históricos; servidor usa versão aplicável, distingue fechamento, faturamento, recebível e recebimento. Encerramento operacional não confirma pagamento |

### Verificações complementares da fase 2.3.4

Estes ensaios futuros detalham os cenários acima. Nenhum foi executado nesta revisão.

- **T09 e T38.** Testar um encarregado com duas obras e substituição em apenas uma. No fim do prazo, negar o acesso temporário com a sessão ainda aberta e preservar os demais vínculos válidos.
- **T13, T14 e T26.** Testar celular e computador simultâneos, revogação, limites de inatividade de 30, 60 e 120 minutos conforme o perfil, duração máxima de 12 horas e expiração da confirmação crítica em cinco minutos.
- **T19 e T20.** Interromper a gravação da evidência obrigatória e confirmar que não ocorre alteração nem entrega de dados críticos. Conferir a captura independente da recusa.
- **T38.** Aceitar autorizações simultâneas e troca de obra no mesmo dia sem sobreposição. Recusar lotação física simultânea e serviços concorrentes para a mesma máquina ou o mesmo operador.


Executar por interface, servidor e acesso direto com identidade comum, conforme a superfície disponível. Cobrir também papéis sem concessão, concessões expiradas e conflitos de escopo. Em consultas, RLS pode devolver conjunto vazio. Conferir ausência de linhas, campos e contagens indevidas. Em mutações negadas, conferir ausência de efeito de negócio e avaliar a evidência prevista na [arquitetura de auditoria](arquitetura-auditoria.md). Registrar versão da política, canal, resultado e evidência sanitizada. Nenhum cenário foi executado nesta fase.
