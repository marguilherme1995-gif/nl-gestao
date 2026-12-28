# Arquitetura de acesso — fase 2.1

**Planejamento.** O protótipo continua público e fictício. Este documento não ativa controles. Consulte a [matriz de permissões](matriz-permissoes.md) e a [trilha de auditoria](arquitetura-auditoria.md).

## Limites aprovados pelo proprietário

Cada funcionário terá uma conta individual. O operador poderá lançar pelo celular e consultar somente informações autorizadas das máquinas vinculadas a ele. O acesso financeiro do operador é proibido. O encarregado poderá lançar dentro do próprio escopo. A empresa poderá centralizar os lançamentos no futuro sem reconstruir o sistema. A autoria original e a das correções serão preservadas.

Os mecanismos, prazos, perfis detalhados e regras de transição abaixo são **propostas para validação**.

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
4. Para leitura operacional, conferir vínculo atual e limitar o histórico ao intervalo autorizado. Para escrita, conferir também a lotação da máquina e o vínculo do executor na data do fato. O operador só lança para si e precisa manter vínculo atual. Para lançamentos tardios por encarregado, exigir responsabilidade atual pela obra e escopo sobre o período do fato. Restringir ao período aberto.
5. Conferir o modo vigente no envio, a versão da regra e a versão do registro. Se houve transferência ou troca de modo durante a edição, rejeitar a gravação e exigir nova avaliação. Serializar alterações concorrentes de vínculo e gravação na mesma transação. Usar identificador de envio para reconhecer repetição no celular sem duplicar o evento.

## Modos de operação propostos

| Modo | Operador | Encarregado |
| --- | --- | --- |
| Descentralizado | Lança fatos próprios no celular | Revisa e pode lançar em contingência justificada dentro do escopo |
| Centralizado | Consulta a parte autorizada e solicita correção | Registra pelos executores habilitados na obra |
| Híbrido | Lança os tipos liberados para sua obra | Lança os tipos reservados e cobre exceções justificadas |

Começar com lançamento direto e validar a distribuição por obra e tipo antes da ativação. No híbrido, classificar cada tipo como direto ou reservado. Exemplo fictício com horímetro direto e abastecimento reservado. Uma regra ausente bloqueia o lançamento. Mudar o modo exige nova versão aprovada e auditada. Preservar a versão antiga nos fatos registrados. Nunca transferir autoria. Uma solicitação de correção não permite contornar o modo.

## PostgreSQL e RLS

- Habilitar segurança por linha (RLS) em todas as relações de negócio, inclusive as auxiliares acessíveis. Começar sem privilégios públicos nem políticas de permissão. Liberar apenas operações necessárias ao papel autenticado. Negar sessões anônimas, inclusive usuários anônimos do Auth. Manter políticas, vínculos administrativos e auditoria em esquemas privados.
- Para consulta, aplicar os critérios da matriz às linhas visíveis. Para inclusão, validar a linha proposta. Para atualização de cadastros, validar tanto a origem quanto o destino, impedindo troca de obra ou autor. Bloquear exclusão e alteração direta de fatos, estornos e trilhas. Revisões seguem operação específica.
- Centralizar as condições obrigatórias. Políticas permissivas podem somar acessos por união. Usar condições restritivas para bloqueios transversais e testar a combinação de todos os perfis. Indexar vínculos por funcionário, máquina, obra e vigência. Evitar políticas recursivas.
- RLS limita linhas. Separar valores, custos e contratos financeiros dos dados operacionais, restringir colunas e projetar apenas campos liberados. Visões devem respeitar o invocador e as permissões subjacentes. Agregar somente após filtrar. Negar acesso às fontes brutas quando a leitura exigir auditoria obrigatória.
- Usuário de aplicação sem propriedade das tabelas, superusuário ou privilégio de ignorar RLS. Considerar RLS forçada para proprietários quando aplicável. Nunca usar chave privilegiada para tráfego normal. Restringir execução de rotinas por padrão. Preferir direitos do invocador. Se uma rotina precisar de privilégio adicional, usar papel dedicado mínimo sujeito a RLS, caminho de busca fixo, objetos qualificados e verificação explícita de identidade e escopo.
- Para documentos, usar armazenamento privado, regras sobre os objetos e seus metadados e vínculo com o registro pai. Revalidar cada download sensível no servidor. Evitar links reutilizáveis que sobrevivam à revogação. Bloquear listagens, miniaturas e eventos em tempo real sem autorização equivalente.

## Ciclo da conta e MFA

- **Entrada.** Convite individual para contato verificado e cadastro público fechado. Ativar após conferência do funcionário, aprovação do perfil e escopo e cadastro do segundo fator. Limitar tentativas e evitar revelar contas existentes. Propor senha individual e aplicativo autenticador TOTP para todos, com piloto de usabilidade no campo.
- **Segundo fator.** Exigir nível AAL2 no servidor e banco para dados de negócio. Antes disso, permitir apenas concluir a autenticação, recuperar o acesso ou sair. Exigir verificação recente para mudanças de perfil, fatores, exportações e aprovações críticas. Validar janela e dispositivos alternativos com a empresa.
- **Recuperação.** Resposta genérica, link de uso único com validade limitada e retorno previamente autorizado. Trocar a senha não remove o MFA. Perda do fator exige verificação independente, aprovação por outra pessoa autorizada, bloqueio temporário, revogação global, novo cadastro de fator e aviso ao titular. Registrar o processo sem guardar códigos.
- **Sessões.** Propor 30 minutos de inatividade e 12 horas de duração absoluta para o piloto. Verificar recursos e custos do plano antes de definir o mecanismo. Diferenciar saída do dispositivo e revogação global. Registrar sessões autorizadas após autenticação completa e verificar a sessão, por identificador verificado e versão de acesso, em cada decisão no banco. Impedir que uma sessão antiga se registre novamente sem nova autenticação.
- **Saída da empresa ou perda do celular.** Bloquear primeiro no banco a conta ou sessão afetada e invalidar permissões em transação. Revogar renovações no Auth, impedir novo login na inativação e repetir falhas de sincronização com alerta. Um token assinado pode continuar dentro da validade. A verificação de bloqueio deve negar a próxima requisição mesmo assim. Encerrar vínculos sem apagar autoria. Reativação exige nova aprovação e nova sessão.

## Cache e fronteiras de confiança

O projeto habilita `cacheComponents` e `partialPrefetching`. A tela demonstrativa reúne finanças e frota. Antes de ligar dados reais, separar consultas e componentes por permissão. Não serializar a fonte financeira em JavaScript, HTML, respostas de componentes de servidor ou dados pré-carregados para operadores.

- Compartilhar apenas conteúdo público estático. Para sessões e dados privados, evitar cache compartilhado e pré-carregamento sensível. Usar respostas privadas sem armazenamento, preservar cabeçalhos de renovação e testar CDN e navegador com duas contas. Nunca guardar respostas com cookies de sessão em cache público.
- Proteger cookies de sessão com transporte seguro, política de mesmo site e acesso restrito ao servidor quando compatível com o fluxo escolhido. Validar origem e proteção contra requisições forjadas nas mutações. Não gravar tokens em logs nem em preferências locais. A chave de tema não participa da autorização.
- Na saída, troca de conta ou perda de autorização, limpar estado privado, encerrar assinaturas e revalidar ao retornar à aba ou pelo histórico. Sem gravação offline no piloto. Informações já visualizadas ou baixadas não podem ser recolhidas por revogação.
- Desconfiar de papéis enviados pelo cliente ou de metadados editáveis pelo usuário. Revalidar permissões no banco, exigir dupla aprovação para mudanças críticas e impedir autoatribuição. Isolar credenciais de integrações e do futuro Power BI com leitura mínima e sem acesso aos dados brutos de auditoria.

## Referências técnicas

[Supabase — sessões](https://supabase.com/docs/guides/auth/sessions), [saída](https://supabase.com/docs/guides/auth/signout), [MFA](https://supabase.com/docs/guides/auth/auth-mfa) e [recuperação de senha](https://supabase.com/docs/guides/auth/passwords). Para as regras de banco, consultar [RLS no Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) e [políticas do PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Para a fronteira web, consultar [SSR e cache](https://supabase.com/docs/guides/auth/server-side/advanced-guide) e [autorização no Next.js](https://nextjs.org/docs/app/guides/authentication).
