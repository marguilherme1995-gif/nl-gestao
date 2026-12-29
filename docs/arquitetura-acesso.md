# Arquitetura de acesso — fase 2.1, revisada em 29/12/2026

**Planejamento.** O protótipo continua público e fictício. Este documento não ativa controles. Consulte a [matriz de permissões](matriz-permissoes.md) e a [trilha de auditoria](arquitetura-auditoria.md).

## Limites aprovados pelo proprietário

**Confirmado em 29/12/2026.** Cada integrante terá conta individual; terceiros que operam máquinas locadas não terão conta. Operadores internos consultam e lançam pelo celular somente nas máquinas e serviços autorizados por vínculos temporais, sem acesso financeiro. O encarregado registra, acompanha e corrige operação, decide solicitações de correção de operadores, lança despesas operacionais e realiza fechamento operacional no escopo, sem autorização superior rotineira. Pode acessar os próprios valores e comprovantes necessários, não faturamento, caixa, lucro ou condições comerciais. O proprietário tem visão executiva integral de operação e finanças, sem participação obrigatória na rotina. A empresa poderá centralizar lançamentos no futuro; preservar autoria original e das correções. Nenhum desses controles está implementado.

## Administrador Geral — requisitos aprovados

Preservar os cinco códigos anteriores: Administrador Geral (`super_admin`), Administrador (`admin`), Financeiro (`financeiro`), Encarregado (`encarregado`) e Operador (`operador`). Acrescentar função executiva distinta para o proprietário, com código aprovado `proprietario`. O requisito confirmado é consulta integral operacional e financeira, não gestão de privilégios ou escrita. Os papéis `admin` e `financeiro` ficam reservados à delegação futura, sem atribuições automáticas nem poderes adicionais até revisão da matriz. O cargo profissional é um atributo cadastral independente. Um encarregado administrativo pode ser Administrador Geral. A designação inicial cabe ao responsável indicado pelo proprietário em registro privado, sem publicar sua identidade. Mudanças de cargo, nome ou e-mail nunca promovem nem rebaixam contas.

**Substituições e obras (decisão 07).** O Administrador Geral pode autorizar o encarregado para várias obras e designar substituto por prazo determinado. Registrar titular, substituto, obras, início, fim, responsável e motivo. Ao terminar a vigência, retirar automaticamente apenas o acesso temporário. Manter a autonomia do encarregado dentro do escopo e a autoria individual de cada ato.

O Administrador Geral tem autoridade máxima em toda a N&L. Pode operar todos os módulos, inclusive financeiro, gerir usuários, permissões, privilégios administrativos e configurações gerais, definir os três modos operacionais, consultar toda a auditoria, exportar dados e corrigir por revisão com histórico. Deve usar MFA e reautenticar-se para ações críticas. Nem esse perfil pode adulterar evidências, dispensar controles obrigatórios ou deixar a empresa sem titular utilizável por decisão administrativa ordinária.

O perfil pertence à aplicação. Suas requisições usam identidade individual e políticas RLS explícitas, com alcance de empresa. Não recebe a chave `service_role`, acesso ao console, privilégios de proprietário do PostgreSQL ou dispensa de RLS. As [chaves privilegiadas do Supabase](https://supabase.com/docs/guides/api/api-keys) podem ignorar RLS. Isolar qualquer operação técnica indispensável do Auth em serviço restrito, com autorização prévia e registro do autor humano.

## Provisionamento e continuidade propostos

### Primeira conta

1. Antes de receber dados reais, o proprietário confirma por canal independente a pessoa designada. Um segundo responsável verifica a autorização e a identidade. Manter evidência mínima em local restrito fora do Git. Nenhuma senha, código, identificação pessoal ou chave integra exemplos, configuração versionada ou carga inicial.
2. Em procedimento administrativo restrito, enviar convite individual, temporário e de uso único. Verificar o contato e associar a conta confirmada ao funcionário pelo identificador imutável do Auth. Até a ativação, restringir o acesso ao cadastro e à validação do fator. Nem o primeiro cadastro público nem a correspondência de nome ou e-mail têm efeito sobre o perfil.
3. Exigir MFA cadastrado e comprovado pelo titular. Vincular a autorização de uso único à empresa, conta verificada, finalidade e validade. Sob bloqueio transacional por empresa, conferir que o provisionamento nunca foi concluído, que não há titular anterior e que a autorização está válida. Registrar atribuição, consumo da autorização, encerramento permanente da inicialização e evento protegido na mesma transação. Falha em qualquer etapa impede a concessão.
4. Desabilitar a via temporária, invalidar convites restantes e exigir nova sessão com MFA. Conferir o evento e o alcance concedido e notificar o proprietário. Recusar repetições, inclusive após inativação, incidente ou restauração. Reconciliar o estado com a evidência independente antes de reabrir um ambiente restaurado.

### Autoridade, reautenticação e sucessão

- **Concessões.** Após a inicialização, somente um Administrador Geral ativo pode conceder ou retirar privilégios administrativos. Proibir alteração do próprio perfil, promoção por exceção, mudança indireta do catálogo ou redefinição de fatores de conta superior pelo administrador comum. Restringir a escrita de atribuições ao fluxo autorizado. Invalidar sessões e versões de acesso afetadas, inclusive ao promover, e exigir novo login. Negar operações se faltar a trilha protegida.
- **Confirmação da ação.** Exigir nova prova de identidade e segundo fator para concessões e revogações, alterações de conta privilegiada, troca de fator, modos e configurações críticas, exportações sensíveis, estornos financeiros e outras ações classificadas como críticas. Reautenticação é prova do próprio usuário, não aprovação superior. Correção operacional e fechamento no escopo do encarregado não exigem segundo aprovador; classificar eventual confirmação recente desses atos no piloto. AAL2 isolado não comprova intenção recente. O piloto aprovado limita a confirmação a cinco minutos. Propõe-se um comprovante de uso único vinculado a sessão, ação, alvo e parâmetros. Validar no servidor e na operação protegida do banco. Alteração dos dados ou expiração exige novo desafio. Ver [orientação da OWASP sobre reautenticação](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
- **Revisão independente de privilégios e recuperação (não da rotina operacional).** Propor que um administrador delegado ou responsável formalizado encaminhe o pedido e que o Administrador Geral decida sobre terceiros. O solicitante não ganha poder de concessão. Se o titular iniciou a mudança e não há outro titular independente, exigir confirmação externa documentada do proprietário ou suplente autorizado distinto antes da execução pelo titular. Sem separação possível, manter o pedido bloqueado. Esse fluxo não autoriza promoção própria.
- **Último titular.** Contar apenas contas ativas, verificadas, vinculadas a funcionário ativo, com MFA válido e atribuição geral vigente. Convites pendentes não contam. Propor atribuição geral sem expiração automática. Serializar por empresa todas as mudanças que afetem essa condição. Recalcular o conjunto resultante antes de confirmar qualquer exclusão, rebaixamento, suspensão, desvinculação, remoção de fator ou alteração em lote. Negar resultado vazio, inclusive em pedidos simultâneos. Para substituição, primeiro ativar o sucessor e testar seu acesso. Depois retirar a atribuição anterior, preservando o histórico.
- **Incidente ou perda do último fator.** Revogar sessões comprometidas imediatamente. O bloqueio de segurança não deve aguardar sucessão. Conservar a atribuição para investigação, suspender seu uso e acionar recuperação assistida, sem reabrir a inicialização. Exigir autorização institucional e verificação independente por duas pessoas, restauração controlada do fator ou sucessão formal, revogação de acessos anteriores, novo MFA e revisão da trilha. Nenhuma conta compartilhada de emergência.
- **Limite técnico.** Uma transação de negócio não abrange ações independentes no Auth ou console. Restringir essas vias aos responsáveis de infraestrutura, antecipar o bloqueio local, reconciliar estados e alertar sobre divergência ou ausência de titular utilizável. Testar também remoção de fator pelo próprio provedor. Não reconhecer privilégios com sessão antiga durante a reconciliação.

Salvo os requisitos expressamente aprovados acima, os mecanismos, prazos e regras de transição são **propostas para validação**.

## Da identidade até o registro

1. O Supabase Auth autentica a pessoa. Associar o identificador imutável da conta a um funcionário por uma relação administrada e única. Separar o cadastro funcional do ciclo de vida da conta. Não reutilizar uma conta quando o funcionário sair.
2. O Next.js recebe a sessão e cria um cliente Supabase por requisição. Validar assinatura, emissor, público, validade e identidade com o SDK oficial. Não confiar na leitura de cookies sem verificação. Conferir a validade da sessão no serviço e o bloqueio local a cada operação protegida.
3. Uma camada de acesso a dados no servidor centraliza autorização e projeção dos campos. Cada ação de servidor, endpoint, consulta de página, exportação e emissão de link de arquivo deve passar pela mesma decisão. Verificação no layout ou redirecionamento antecipado servem apenas à navegação.
4. Enviar a identidade do usuário ao PostgreSQL. O banco reaplica as restrições mesmo em chamadas diretas. O navegador recebe apenas os campos necessários à tarefa. Operações administrativas do Auth ficam em fluxo servidor separado, com permissão explícita, MFA e auditoria.

### Dados conceituais

| Relação | Responsabilidade |
| --- | --- |
| Funcionário e conta | Identificador funcional estável, vínculo com Auth, situação e versão de acesso |
| Perfil e permissão | Catálogo de ações por recurso, campos permitidos e limites de delegação |
| Atribuição | Funcionário, perfil, unidade ou obra, início, fim, concessor e justificativa |
| Exceção | Ação concedida ou negada dentro do limite do perfil, escopo, aprovação e expiração obrigatória |
| Lotação da máquina | Obra e intervalo de vigência, com histórico de transferências |
| Vínculo operacional | Operador, máquina, obra, vigência e responsável pela atribuição |
| Regra de lançamento | Obra, tipo de evento, modo, vigência, versão e aprovador |
| Evento e revisão | Operador responsável, autor autenticado, instante do fato, instante de registro e referências às versões aplicadas |

Usar instantes em UTC e intervalos com início inclusivo e fim exclusivo. Definir o fuso da obra para exibição e fechamento. Encerrar vínculos por vigência preserva a explicação histórica de cada decisão. Evitar regras de modo sobrepostas para a mesma obra e tipo de evento.

## Como decidir uma permissão

O controle por perfil (RBAC) define as ações candidatas. Vínculo, escopo, tempo, campos e modo restringem cada ação. Reavaliar no banco a cada pedido, inclusive com token emitido antes de uma transferência.

1. Exigir identidade válida, sessão ativa, funcionário ativo, associação inequívoca e nível de autenticação suficiente.
2. Aplicar proibições fixas e negativas explícitas antes de concessões. Proibir acumular o perfil operador com qualquer perfil que amplie seu escopo ou dê acesso financeiro. Rejeitar atribuição incompatível e bloquear acesso ambíguo até revisão.
3. Exigir uma atribuição vigente que satisfaça simultaneamente ação e escopo. Uma permissão de uma obra não pode ser combinada com o alcance de outra. Exceções só dentro do limite delegável aprovado. Ausência ou inconsistência de regra implica recusa.
4. Para leitura operacional, conferir vínculo atual e limitar o histórico ao intervalo autorizado. Para escrita operacional com executor interno, conferir também a lotação da máquina e o vínculo do executor na data do fato. O operador só lança para si, em serviço interno, mantendo vínculo atual e na data do fato. Horímetro interno pode ser enviado no dia da leitura, preservando a hora real; exceções tardias seguem fluxo do encarregado. Para lançamentos por encarregado, exigir responsabilidade atual pela obra e escopo sobre o período do fato. Terceiros são identificados cadastralmente, sem conta, e leituras disponíveis são registradas pelo encarregado em fechamento mensal/contratual. Novos fatos ordinários restringem-se ao período aberto; correções ou leituras tardias que afetem período fechado seguem ajuste referenciado, sem reabrir ou sobrescrever o fechamento.
5. Conferir o modo vigente no envio, a versão da regra e a versão do registro. Se houve transferência ou troca de modo durante a edição, rejeitar a gravação e exigir nova avaliação. Serializar alterações concorrentes de vínculo e gravação na mesma transação. Usar identificador de envio para reconhecer repetição no celular sem duplicar o evento.

## Modos de operação propostos

| Modo | Operador | Encarregado |
| --- | --- | --- |
| Descentralizado | Lança fatos próprios no celular | Lança, acompanha, corrige e decide solicitações no escopo; registra por terceiros |
| Centralizado | Consulta a parte autorizada e solicita correção | Registra pelos executores habilitados na obra |
| Híbrido | Lança os tipos liberados para sua obra | Lança os tipos reservados e atua no próprio escopo, inclusive terceiros e correções |

Começar com lançamento direto para serviços internos; locação operada por terceiros sempre tem registro pelo encarregado. Validar distribuição por obra e tipo antes da ativação. No híbrido, classificar cada tipo como direto ou reservado. Exemplo fictício com horímetro direto e abastecimento reservado. Uma regra ausente bloqueia o lançamento. O Administrador Geral configura os modos. Mudar o modo exige nova versão autorizada pelo Administrador Geral e auditada, sem aprovação rotineira da Diretoria. Preservar a versão antiga nos fatos registrados. Nunca transferir autoria. Uma solicitação de correção não permite contornar o modo.

## Separação operacional, executiva e financeira

- Menus, painéis, pesquisas, botões, notificações e downloads devem omitir funções e registros não autorizados; autorização no servidor e banco continua necessária.
- O encarregado vê fatos operacionais no escopo e seus próprios gastos operacionais (valores e comprovantes necessários). Projetar essa visão separadamente do razão, títulos, pagamentos, faturamento, margens e preços contratuais. Não permitir filtros ou agregados que revelem dados gerais. A despesa entra uma única vez no financeiro por origem rastreável, sem expor a movimentação financeira ao encarregado.
- O fechamento operacional contém leitura/horas, período e estado. Recebe confirmação não monetária. O servidor calcula faturamento com os termos comerciais vigentes e persiste os resultados em área financeira; não retornar valor, franquia comercial, excedente precificado, dados de título ou recebimento a quem não os pode ler. Condições operacionais necessárias são projeção separada.
- O proprietário terá leitura executiva da empresa, inclusive financeira, sem conceder privilégios, aprovar rotinas ou modificar registros por padrão. O administrador delegado e financeiro são papéis reservados; conceder somente limites validados.
- Classificar anexos por conteúdo e registro pai. Comprovantes de despesa própria autorizada são exceção restrita à operação; nota/documento com conteúdo financeiro misto recebe classificação mais restritiva, com eventual versão minimizada. O acesso à despesa não autoriza outros documentos financeiros.

## PostgreSQL e RLS

**Limites da primeira entrega.** Os [papéis técnicos da fundação](primeira-migracao.md#papéis-e-limites-de-acesso) são separados dos seis perfis da aplicação. Os papéis de execução e de escrita de auditoria começam sem uso ou criação nos cinco esquemas. Conferir também o acesso por herança e a possibilidade de assumir outro papel. As políticas por operação abaixo serão introduzidas nas etapas correspondentes.

- Habilitar segurança por linha (RLS) em todas as relações de negócio, inclusive as auxiliares acessíveis. Começar sem privilégios públicos nem políticas de permissão. Liberar apenas operações necessárias ao papel autenticado. Negar sessões anônimas, inclusive usuários anônimos do Auth. Manter políticas, vínculos administrativos e auditoria em esquemas privados.
- Para consulta, aplicar os critérios da matriz às linhas visíveis. Para inclusão, validar a linha proposta. Para atualização de cadastros, validar tanto a origem quanto o destino, impedindo troca de obra ou autor. Bloquear exclusão e alteração direta de fatos, estornos e trilhas. Revisões seguem operação específica.
- Centralizar as condições obrigatórias. Políticas permissivas podem somar acessos por união. Usar condições restritivas para bloqueios transversais e testar a combinação de todos os perfis. Indexar vínculos por funcionário, máquina, obra e vigência. Evitar políticas recursivas.
- RLS limita linhas. Separar valores, custos e contratos financeiros dos dados operacionais, restringir colunas e projetar apenas campos liberados. Visões devem respeitar o invocador e as permissões subjacentes. Agregar somente após filtrar. Negar acesso às fontes brutas quando a leitura exigir auditoria obrigatória.
- Usuário de aplicação sem propriedade das tabelas, superusuário ou privilégio de ignorar RLS. Considerar RLS forçada para proprietários quando aplicável. Nunca usar chave privilegiada para tráfego normal. Restringir execução de rotinas por padrão. Preferir direitos do invocador. Se uma rotina precisar de privilégio adicional, usar papel dedicado mínimo sujeito a RLS, caminho de busca fixo, objetos qualificados e verificação explícita de identidade e escopo.
- Para documentos, usar armazenamento privado, regras sobre os objetos e seus metadados e vínculo com o registro pai. Revalidar cada download sensível no servidor. Evitar links reutilizáveis que sobrevivam à revogação. Bloquear listagens, miniaturas e eventos em tempo real sem autorização equivalente.

## Ciclo da conta e MFA

**Estado em desenvolvimento em 29/12/2026.** O [inventário do Supabase](inventario-supabase.md) confirma cadastro público fechado, confirmação de e-mail exigida e TOTP habilitado no provedor. A aplicação ainda precisa exigir o segundo fator, controlar sessões e aplicar as permissões. Os fluxos abaixo orientam a implementação futura.

- **Entrada.** Convite individual para contato verificado e cadastro público fechado. Ativar após conferência do funcionário, aprovação do perfil e escopo e cadastro do segundo fator. Limitar tentativas e evitar revelar contas existentes. Exigir MFA individual em todos os perfis, inicialmente com TOTP. Validar a experiência de campo. Avaliar futuramente passkeys com verificação nativa (PIN ou biometria do dispositivo), somente se estabilidade e compatibilidade do recurso do Supabase forem verificadas. O suporte foi indicado como experimental na revisão; confirmar documentação e testes antes de depender dele. Manter senha individual e TOTP como alternativa segura; nunca coletar PIN/senha do aparelho ou criar PIN fixo como substituto de MFA. Validar se o fluxo passkey satisfaz o nível de autenticação exigido no servidor e banco; não presumir.
- **Segundo fator.** Propor exigir nível AAL2 no servidor e banco para dados de negócio (validar compatibilidade com passkeys; se não satisfizer a política, usar TOTP). Antes disso, permitir apenas concluir a autenticação, recuperar o acesso ou sair. Exigir verificação recente para mudanças de perfil, fatores, exportações e aprovações críticas. Testar a expiração da confirmação crítica e a troca de dispositivo.
- **Recuperação.** Resposta genérica, link de uso único com validade limitada e retorno previamente autorizado. Trocar a senha não remove o MFA. Perda do fator exige verificação independente, aprovação por outra pessoa autorizada (responsável pela recuperação do Administrador Geral ainda a definir, antes da produção), bloqueio temporário, revogação global, novo cadastro de fator e aviso ao titular. Registrar o processo sem guardar códigos.
- **Sessões.** Permitir sessões persistentes simultâneas em celular e computador. Revogar o acesso em caso de perda, roubo ou desligamento. Verificar recursos e custos do plano antes de definir o mecanismo. Diferenciar saída do dispositivo e revogação global. Registrar sessões autorizadas após autenticação completa e verificar a sessão, por identificador verificado e versão de acesso, em cada decisão no banco. Impedir que uma sessão antiga se registre novamente sem nova autenticação.

### Piloto de sessões

A decisão 08 da [fase 2.3.4](../PROJECT.md#fase-234--decisões-aprovadas-em-29122026) aprova estes limites para o piloto. A aplicação deverá exigir nova autenticação quando o primeiro limite for atingido.

| Perfil | Inatividade | Duração máxima |
| --- | --- | --- |
| Administrador Geral, Proprietário, Administrador e Financeiro | 30 minutos | 12 horas |
| Encarregado | 60 minutos | 12 horas |
| Operador | 120 minutos | 12 horas |

Os parâmetros dos perfis reservados só terão efeito se forem ativados futuramente. Avaliar o uso em campo antes de fixar os valores de produção. O provedor permanece com as [configurações inventariadas](inventario-supabase.md). Testar a expiração e a revogação no servidor e no banco mesmo com token ainda válido.
- **Saída da empresa ou perda do celular.** Bloquear primeiro no banco a conta ou sessão afetada e invalidar permissões em transação. Revogar renovações no Auth, impedir novo login na inativação e repetir falhas de sincronização com alerta. Um token assinado pode continuar dentro da validade. A verificação de bloqueio deve negar a próxima requisição mesmo assim. Encerrar vínculos sem apagar autoria. Reativação exige nova aprovação e nova sessão.

## Cache e fronteiras de confiança

O projeto habilita `cacheComponents` e `partialPrefetching`. A tela demonstrativa reúne finanças e frota. Antes de ligar dados reais, separar consultas e componentes por permissão. Não colocar valores privados em URLs, logs de navegação ou chaves de cache. Não serializar a fonte financeira em JavaScript, HTML, respostas de componentes de servidor ou dados pré-carregados para operadores.

- Compartilhar apenas conteúdo público estático. Para sessões e dados privados, evitar cache compartilhado e pré-carregamento sensível. Usar respostas privadas sem armazenamento, preservar cabeçalhos de renovação e testar CDN e navegador com duas contas. Nunca guardar respostas com cookies de sessão em cache público.
- Proteger cookies de sessão com transporte seguro, política de mesmo site e acesso restrito ao servidor quando compatível com o fluxo escolhido. Validar origem e proteção contra requisições forjadas nas mutações. Não gravar tokens em logs nem em preferências locais. A chave de tema não participa da autorização.
- Na saída, troca de conta ou perda de autorização, limpar estado privado, encerrar assinaturas e revalidar ao retornar à aba ou pelo histórico. Sem gravação offline no piloto; prever futuro envio pendente com identificação idempotente, validade do vínculo e regras de conflito reavaliadas no servidor. Informações já visualizadas ou baixadas não podem ser recolhidas por revogação.
- Desconfiar de papéis enviados pelo cliente ou de metadados editáveis pelo usuário. Revalidar permissões no banco, exigir revisão independente para mudanças de privilégios e recuperação quando aplicável e impedir autoatribuição. Isolar credenciais de integrações e do futuro Power BI com leitura mínima e sem acesso aos dados brutos de auditoria.

## Referências técnicas

[Supabase — sessões](https://supabase.com/docs/guides/auth/sessions), [saída](https://supabase.com/docs/guides/auth/signout), [MFA](https://supabase.com/docs/guides/auth/auth-mfa) e [recuperação de senha](https://supabase.com/docs/guides/auth/passwords). Para as regras de banco, consultar [RLS no Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) e [políticas do PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Para a fronteira web, consultar [SSR e cache](https://supabase.com/docs/guides/auth/server-side/advanced-guide) e [autorização no Next.js](https://nextjs.org/docs/app/guides/authentication).
