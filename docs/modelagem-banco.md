# Fundação relacional da N&L — fase 2.3.1, revisada em 29/12/2026

**Revisão documental aprovada em 29/12/2026.** O desenho físico continua em proposta. A fase 2.3.1 ocorreu sem inspeção remota. O [inventário posterior](inventario-supabase.md) confirmou a ausência de esquemas de negócio e registrou as correções de segurança. Os nomes físicos e as relações abaixo são candidatos. Ver [dicionário](dicionario-dados.md), [plano de migrações](plano-migracoes.md), [acesso](arquitetura-acesso.md), [matriz](matriz-permissoes.md) e [auditoria](arquitetura-auditoria.md).

## O que já foi decidido

- Conta individual por integrante interno, sem contas para terceiros. Cargo independente do perfil. Preservar os códigos `super_admin`, `admin`, `financeiro`, `encarregado` e `operador`; adicionar função executiva do proprietário (código aprovado `proprietario`, leitura operacional e financeira integral). Administrador e financeiro delegados ficam reservados.
- O Administrador Geral tem autoridade máxima na aplicação, inclusive finanças, configuração, privilégios, exportação, consulta integral da trilha e correção com histórico. Exigir MFA, reautenticação crítica e proteção do último titular. Não atribuir chaves de serviço, propriedade de tabelas ou poder de apagar a trilha.
- Operador lança pelo celular para máquinas e serviços autorizados por vínculos temporais, nunca recebe dados financeiros. Encarregado lança e corrige dentro do escopo, decide solicitações de correção, lança despesas operacionais e fecha diretamente; sem aprovação superior. Proteger valores gerais e contratuais, permitindo a consulta aos gastos próprios necessários. Distinguir execução interna de terceiro. Preservar executor ou origem externa, autor e responsáveis pelas revisões. Permitir centralização posterior e modo híbrido. Requisitos comerciais e financeiros confirmados constam em [PROJECT.md](../PROJECT.md).

A matriz da fase 2.1 é a referência funcional. Não inferir permissões por hierarquia numérica, cargo, e-mail ou nome. A organização física abaixo, os detalhes de governança e as opções de negócio ao final ainda precisam de validação.

## Ponto de integração observado

A fase 2.2 usa clientes de navegador e servidor com chave publicável, leitura de cookies por requisição e Proxy para `/painel` e subrotas. O Proxy chama `getClaims()` e propaga cookies e cabeçalhos de renovação. Não exige login. A leitura de configurações públicas do Auth não comprovou acesso PostgreSQL. Não reutilizar a tela fictícia com seu conjunto financeiro para entregar dados reais a operadores.

O servidor deve futuramente verificar identidade, estado da sessão e ação a cada requisição privada. O PostgreSQL decide sobre os registros no contexto do usuário. Restringir projeções antes de renderizar, serializar ou agregar. Evitar cache compartilhado de sessões e dados privados, inclusive no pré-carregamento. Testar troca de usuário com as opções atuais de cache do Next.js.

## Diagrama entidade-relacionamento

Relações principais propostas. A empresa delimita os dados locais sem pressupor um produto multiempresa. Para legibilidade, as chaves de empresa repetidas e referências secundárias de autoria estão no dicionário. AUTH_USERS representa a tabela gerenciada pelo Supabase. As entidades de máquina, obra e unidade começam como referências mínimas para autorização. O domínio ampliado a seguir é conceitual e não deve ser criado antecipadamente na fundação.

```mermaid
erDiagram
    EMPRESAS ||--o{ FUNCIONARIOS : emprega
    FUNCIONARIOS ||--o{ HISTORICO_CARGOS : exerce
    CARGOS ||--o{ HISTORICO_CARGOS : classifica
    FUNCIONARIOS ||--o| CONTAS : identifica
    AUTH_USERS |o--o| CONTAS : autentica
    CONTAS ||--o{ SESSOES : possui
    CONTAS ||--o{ ATRIBUICOES : recebe
    PERFIS ||--o{ ATRIBUICOES : define
    ESCOPOS ||--o{ ATRIBUICOES : limita
    PERFIS ||--o{ PERFIL_PERMISSAO : autoriza
    PERMISSOES ||--o{ PERFIL_PERMISSAO : especifica
    ATRIBUICOES ||--o{ EXCECOES : restringe
    PERMISSOES ||--o{ EXCECOES : controla
    EMPRESAS ||--o{ ESCOPOS : delimita
    UNIDADES |o--o| ESCOPOS : identifica
    OBRAS |o--o| ESCOPOS : identifica
    FUNCIONARIOS ||--o{ VINCULOS : executa
    LOTACOES ||--o{ VINCULOS : situa
    MAQUINAS ||--o{ LOTACOES : ocupa
    OBRAS ||--o{ LOTACOES : recebe
    OBRAS ||--o{ REGRAS_MODO : configura
    TIPOS_EVENTO ||--o{ REGRAS_MODO : distingue
    CONTAS ||--o{ DECISOES : solicita
    DECISOES ||--o{ ATRIBUICOES : fundamenta
    DECISOES ||--o{ EXCECOES : fundamenta
    DECISOES ||--o{ REGRAS_MODO : aprova
    CONTAS |o--o{ EVENTOS : origina
    DECISOES |o--o{ EVENTOS : documenta
    EVENTOS ||--o| ENTREGAS : replica
```

## Fronteiras de dados

**Fase 2.3.4, decisões 01 e 02.** A fundação atende à N&L como empresa única, com identificação da empresa para expansão futura. Preparar apenas `cadastro`, `acesso`, `auditoria`, `operacao` e `api`. Manter os quatro primeiros privados e o último fechado até testes por operação. Os demais esquemas de negócio pertencem a módulos posteriores.

| Esquema | Conteúdo proposto | Acesso |
| --- | --- | --- |
| `auth` | Identidades gerenciadas pelo Supabase | Referenciar exclusivamente a PK de usuários. Não expor pelo projeto |
| `cadastro` | Empresa, pessoas, cargos e referências mínimas | Privado |
| `acesso` | Conta local, sessões admitidas, escopos, RBAC e decisões | Privado, sem gravação livre pelo usuário |
| `operacao` | Lotações, vínculos, leituras, ocorrências, regras de lançamento, fechamentos e fatos operacionais | Privado, sem preços contratuais ou finanças gerais; projeção restrita de despesas próprias |
| `locacoes` (candidato) | Contratos e termos operacionais | Privado, condições comerciais segregadas |
| `financeiro` (candidato) | Versões comerciais, despesas com valores, faturamento, títulos, baixas e estornos | Privado, acesso por ação/campo; somente projeção mínima de despesa própria para encarregado |
| `documentos` (candidato) | Metadados e classificação de anexos privados | Privado, vínculo ao registro pai e autorização do objeto |
| `auditoria` | Eventos e controle de entrega | Privado, escrita segregada |
| `api` | Somente contratos de leitura e comandos individuais revisados | Único esquema de negócio candidato à exposição na Data API |
| `analitico` | Futuras projeções agregadas para Power BI | Privado, papel técnico de leitura, sem acesso geral às fontes |

**Fundação aprovada na fase 2.3.5.** A [primeira migração](primeira-migracao.md) prevê `nl_owner` como proprietário de `cadastro`, `acesso`, `operacao` e `api`. A propriedade de `auditoria` pertence a `nl_audit_owner` no desenho aprovado. O conteúdo indicado na tabela é futuro. Negar acesso inicial a usuários comuns e anônimos. Preservar os esquemas expostos e os serviços internos do Supabase. Não colocar tabelas de negócio em `public`.

- Conceder ao papel autenticado apenas uso do esquema necessário e acesso explícito por objeto e operação. Nenhum acesso de aplicação para criar objetos, truncar tabelas, editar papéis ou alterar a trilha. RLS habilitada nas tabelas de negócio antes de qualquer concessão. Separar proprietário de migração dos papéis de execução. Avaliar RLS forçada para proprietários, sem confiar nela contra superusuários ou papéis que ignoram RLS.
- Leituras comuns podem usar visões com direitos do invocador quando disponíveis. Nesse desenho o invocador precisa das permissões mínimas nas fontes, restritas por coluna e RLS. Se isso ampliar acesso ou contornar auditoria, retirar essa opção e mediar a operação. Nunca conceder leitura bruta da trilha ou das fontes sensíveis a usuários da aplicação.
- Para comandos e leituras críticas, preferir mediação no servidor e rotinas com execução explícita. Funções não recebem proteção automática de RLS na chamada. Verificar ação e sujeito dentro da fronteira confiável. Isolar eventual rotina com direitos do definidor em esquema não exposto, caminho de busca fixo, nomes qualificados, papel mínimo sujeito a RLS, sem execução pública. Não confiar em identificadores de autor, empresa ou aprovação enviados pelo cliente. Evitar recursão das políticas em relações auxiliares.
- O `super_admin` recebe políticas explícitas de empresa para as ações autorizadas. O limite de empresa, a proteção da autoria, o MFA, a revisão independente aplicável a privilégios e recuperação e a proibição de adulterar logs permanecem. Jamais transformar esse código em papel PostgreSQL.

Referências oficiais sobre [proteção da Data API](https://supabase.com/docs/guides/api/securing-your-api), [RLS no Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) e [políticas e papéis no PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

## Decisão por registro

1. Derivar a conta pela identidade Auth validada. Exigir conta vinculada, funcionário ativo, sessão admitida e não revogada, versão de acesso corrente e fator adequado. Uma alegação no token não substitui o estado atual do banco.
2. Selecionar uma atribuição vigente que cubra ação e escopo simultaneamente. Verificar permissão do perfil e exceções limitadas à atribuição. Proibição fixa ou negativa aplicável ao recurso vence concessões, inclusive de outra atribuição. Bloquear combinações incompatíveis com operador. Na dúvida, recusar.
3. Verificar o recurso de destino. Para operador, limitar a leitura ao vínculo atual e ao intervalo permitido. Na gravação do operador exigir o próprio funcionário, vínculo na data do fato e vínculo válido agora. Para encarregado exigir obra/serviço autorizado agora e no período, com vínculo histórico do executor interno ou origem externa da leitura, sem conta de terceiro. Aplicar período aberto a fatos ordinários e regra vigente no envio; ajustes de período fechado referenciam o original. A configuração vigente no fato e a aplicada no envio são informações distintas.
4. Em modo descentralizado permitir envio direto interno e o lançamento autônomo do encarregado conforme matriz. Terceiros sempre têm coleta e registro por encarregado, sem criar leituras ausentes. No centralizado reservar ao encarregado. No híbrido usar a distribuição por obra e tipo. Permitir intervenção excepcional do Administrador Geral com justificativa e executor válido. Sem regra válida, bloquear. Rejeitar formulário antigo após mudança de modo.
5. Para leitura aplicar visibilidade às linhas e aos campos. Para inclusão verificar o estado proposto. Para alteração validar origem e destino. Negar exclusão direta de históricos. Não permitir que uma mudança de proprietário, lote, anexo ou exportação amplie acesso. Proteger também agregados, arquivos e canais em tempo real.

## Transações e último Administrador Geral

- **Primeira atribuição.** Provisionar sob autorização institucional independente de uso único, ligada à conta verificada com MFA. Serializar pela linha da empresa, validar que a inicialização nunca terminou e confirmar decisão, atribuição, marca permanente de conclusão e evento em uma transação. Não deduzir inicialização pela contagem zero. Recuperar desastre por procedimento próprio.
- **Alterações de autoridade.** Toda via ordinária que afete elegibilidade deve bloquear a mesma linha de empresa antes de ler o estado decisório. Incluir perfil, cargo apenas se implicar inativação funcional, conta, funcionário, vínculo Auth, MFA, suspensões, exceções, catálogo e lote. Após obter o bloqueio, reler em uma nova instrução sob isolamento de leitura confirmada. Aplicar a mudança e conferir o conjunto final antes de confirmar. Proibir escrita paralela fora do fluxo. Um simples teste de contagem na interface permite duas remoções simultâneas.
- **Invariante.** Após inicialização, preservar ao menos um titular distinto ativo e verificável com funcionário ativo, vínculo Auth confirmado, MFA válido, autoridade efetiva integral e atribuição geral vigente na empresa. Sessão aberta não é requisito para contar um titular. Convite não conta. Propor titularidade geral sem término agendado e sem exceções que retirem seus poderes silenciosamente. Impedir agendamentos que possam zerar o conjunto. Primeiro habilitar e testar o sucessor. Só então encerrar a atribuição anterior. Registrar e recusar autoelevação.
- **Limite externo.** O bloqueio local não serializa mudanças no console do Auth. Manter evidência local de verificação confiável, restringir vias externas e reconciliar eventos e divergências antes de autorizar. Em comprometimento, bloquear imediatamente inclusive o último titular, sinalizar incidente e recuperar por verificação independente. Não liberar acesso para satisfazer a contagem. Não reabrir o provisionamento.
- **Demais concorrências.** Reservar o bloqueio da empresa a mudanças de autoridade. Para lançamentos, coordenar escritores de vínculo, lotação e regra por bloqueio dos mesmos registros estáveis de conta, obra e máquina em ordem fixa. Revalidar versões e vigências antes de persistir. Deduplicar reenvios por conta e chave da operação. Usar controle de versão nas correções. Em impasse ou falha de serialização, repetir a transação inteira com limite, sem duplicar efeitos externos. Nunca manter bloqueio durante chamada de rede.

Consultar [bloqueios explícitos](https://www.postgresql.org/docs/current/explicit-locking.html) e [isolamento transacional](https://www.postgresql.org/docs/current/transaction-iso.html).

## Modelo conceitual ampliado — módulos futuros

Os requisitos são confirmados; agrupamentos, nomes, chaves e cardinalidades detalhadas abaixo são candidatos ao desenho futuro. Não são SQL nem escopo de implementação imediata. A separação física e as projeções de leitura devem impedir acesso monetário por operador/encarregado, preservando a exceção dos gastos próprios do encarregado.

| Domínio | Entidades e relações candidatas | Regras |
| --- | --- | --- |
| Localização e serviços | Contratante, local/obra, contrato, lotação de máquina por intervalo, serviço e responsáveis | Histórico de máquina, localização, contratante, período e responsáveis. Vínculos internos temporais independentes; operador pode atuar em máquinas distintas. Permitir vínculos simultâneos e turnos distintos. Impedir lotação física em duas obras ao mesmo tempo e execução simultânea de serviços pelo mesmo operador ou máquina. Aceitar transferência no mesmo dia sem sobreposição |
| Execução e horímetro | Serviço classificado interno/terceiro, medidor, leitura, versão e solicitação de correção | Interno: fim do serviço, envio no dia, data/hora reais. Terceiro: disponível no fechamento mensal/final, sem conta nem leituras intermediárias fabricadas. Se horário exato não disponível, guardar precisão/origem. Correção direta pelo encarregado ou decisão de solicitação do operador |
| Ocorrências e manutenção | Ocorrência, inspeção/limpeza, necessidade, ordem de manutenção, responsabilidade, anexos | Descrição, data, autor/executor, evidências. Manutenção normal por N&L; avaria por mau uso exige apuração de responsabilidade. Separar eventual cobrança e ressarcimento |
| Combustível | Abastecimento, regra de responsabilidade por intervalo de contrato/máquina/obra | Guardar litros, registrador, fornecedor e pagador separadamente. Só obrigação N&L entra no financeiro; consumo e responsabilidade não são despesa automaticamente |
| Locação | Contrato, equipamentos/períodos e termos comerciais versionados privados | Mensalidade, franquia, preço hora excedente, vigência e condições específicas. Sem sobreposição de versões aplicáveis; preservar histórico. Não presumir prorrateio ou rateio |
| Fechamento | Fechamento operacional, referências às versões das leituras, ajuste operacional | Encarregado fecha no escopo sem aprovação hierárquica. Preservar conjunto fechado e diferenças posteriores. Não expor termos comerciais ou valores na resposta |
| Faturamento | Apuração server-side, versão do contrato e fechamento de origem; ajuste financeiro vinculado | Proposta base para mês completo com horas comprovadas: mensalidade + máximo(0, horas elegíveis menos franquia) × tarifa excedente. Ausência de leitura não equivale a zero; marcar insuficiência e seguir regra comercial a definir. Revisões não substituem apuração original nem confirmam recebimento |
| Financeiro | Categoria/subcategoria, centro de custo, lançamento/obrigação/título, parcelas, baixas e alocações, estorno/retificação | Receitas, despesas, investimentos e demais tipos; vínculos opcionais a máquina, obra, contrato, centro de custo. Despesas administrativas sem máquina. Separar previsão/competência, obrigação e caixa; pagamentos parciais reconciliados. Origem única e alocação para impedir dupla contagem |
| Anexos | Metadados privados e referência tipada ao registro pai | Fotos, comprovantes e notas; autorização por pai e classificação. Despesa própria não dá acesso a preços ou comprovantes de terceiros |
| Análise | Projeções operacionais, financeiras e executivas, futuras projeções Power BI | Definir faturamento, resultado operacional, consolidado e fluxo de caixa separadamente. Saldo manual calculado, não saldo bancário verificado; nenhuma integração bancária |

### Consistência de fluxos

- Um gasto operacional pode originar uma obrigação financeira rastreada por chave de origem única; não criar duas despesas (operacional e financeira) somadas como distintas. O encarregado pode corrigir o próprio fato com histórico, e repercussões financeiras seguem lançamento/ajuste autorizado no servidor, sem expor saldo ou valor de baixa. Não alterar silenciosamente pagamento efetuado. O tratamento contábil específico continua a validar.
- Horas calculadas derivam de leituras válidas e versões de medidor. Validar vizinhas, trocas e lacunas; jamais preencher lacunas com leituras inventadas. Fechamento pode registrar indisponibilidade de informação, sem presumir faturamento definitivo quando faltarem dados necessários ao contrato.
- Para múltiplas baixas, contabilizar cada alocação uma vez; saldo pendente derivado do título e baixas/estornos. Não tratar previsão ou fatura como caixa recebido. Valor monetário decimal exato e moeda a definir; para custos compartilhados, rateio rastreável sem alterar origem.
- Guardar identificador de envio e versão do registro desde a fundação; futuro offline exige revalidação de escopo, deduplicação e conflitos. Não implementar fila offline.
- Preservar a separação entre desenvolvimento e produção. Antes de produção, avaliar planos, hospedagem comercial, backups de banco e de arquivos e restauração coerente.

## Integrações futuras e decisões abertas

- Power BI consumirá projeções mínimas por identidade dedicada, com revisão de exportações, acesso no relatório e retenção das cópias. Um conjunto importado precisa de controles próprios.
- **A validar:** implementação dos controles temporais, medidores e regras de leitura tardia, prorrateio/reajuste no mês e insuficiência de dados, alocações e definições dos indicadores, política financeira de estorno, recuperação do Administrador Geral, compatibilidade de passkeys, resultados do piloto de sessões, retenção, exposição da API e anexos. Ver [plano](plano-migracoes.md).
