# Fundação relacional da N&L — fase 2.3.1

**Estado:** proposta documental para revisão. Nenhum objeto criado ou inspecionado no ambiente remoto. Os nomes físicos e as relações abaixo são candidatos. Ver [dicionário](dicionario-dados.md), [plano de migrações](plano-migracoes.md), [acesso](arquitetura-acesso.md), [matriz](matriz-permissoes.md) e [auditoria](arquitetura-auditoria.md).

## O que já foi decidido

- Conta individual por funcionário. Cargo profissional independente de perfil. Os cinco códigos aprovados são `super_admin`, `admin`, `financeiro`, `encarregado` e `operador`.
- O Administrador Geral tem autoridade máxima na aplicação, inclusive finanças, configuração, privilégios, exportação, consulta integral da trilha e correção com histórico. Exigir MFA, reautenticação crítica e proteção do último titular. Não atribuir chaves de serviço, propriedade de tabelas ou poder de apagar a trilha.
- Operador lança pelo celular somente para máquinas vinculadas e nunca recebe dados financeiros. Encarregado lança dentro do seu escopo. Preservar executor, autor e responsáveis pelas revisões. Permitir centralização posterior e modo híbrido.

A matriz da fase 2.1 é a referência funcional. Não inferir permissões por hierarquia numérica, cargo, e-mail ou nome. A organização física abaixo, os detalhes de governança e as opções de negócio ao final ainda precisam de validação.

## Ponto de integração observado

A fase 2.2 usa clientes de navegador e servidor com chave publicável, leitura de cookies por requisição e Proxy para `/painel` e subrotas. O Proxy chama `getClaims()` e propaga cookies e cabeçalhos de renovação. Não exige login. A leitura de configurações públicas do Auth não comprovou acesso PostgreSQL. Não reutilizar a tela fictícia com seu conjunto financeiro para entregar dados reais a operadores.

O servidor deve futuramente verificar identidade, estado da sessão e ação a cada requisição privada. O PostgreSQL decide sobre os registros no contexto do usuário. Restringir projeções antes de renderizar, serializar ou agregar. Evitar cache compartilhado de sessões e dados privados, inclusive no pré-carregamento. Testar troca de usuário com as opções atuais de cache do Next.js.

## Diagrama entidade-relacionamento

Relações principais propostas. A empresa delimita os dados locais sem pressupor um produto multiempresa. Para legibilidade, as chaves de empresa repetidas e referências secundárias de autoria estão no dicionário. AUTH_USERS representa a tabela gerenciada pelo Supabase. As entidades de máquina, obra e unidade são apenas referências mínimas para autorização.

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

| Esquema | Conteúdo proposto | Acesso |
| --- | --- | --- |
| `auth` | Identidades gerenciadas pelo Supabase | Referenciar exclusivamente a PK de usuários. Não expor pelo projeto |
| `cadastro` | Empresa, pessoas, cargos e referências mínimas | Privado |
| `acesso` | Conta local, sessões admitidas, escopos, RBAC e decisões | Privado, sem gravação livre pelo usuário |
| `operacao` | Lotações, vínculos e regras de lançamento | Privado, sem custos ou preços |
| `auditoria` | Eventos e controle de entrega | Privado, escrita segregada |
| `api` | Somente contratos de leitura e comandos individuais revisados | Único esquema de negócio candidato à exposição na Data API |
| `analitico` | Futuras projeções agregadas para Power BI | Privado, papel técnico de leitura, sem acesso geral às fontes |

Proposta inicial de negar tudo ao público, inclusive ao papel anônimo. Não colocar tabelas de negócio em `public`. Revisar esquemas expostos, privilégios existentes e padrões de cada criador de objetos antes de mudar configurações. Não retirar permissões dos serviços internos do Supabase indiscriminadamente.

- Conceder ao papel autenticado apenas uso do esquema necessário e acesso explícito por objeto e operação. Nenhum acesso de aplicação para criar objetos, truncar tabelas, editar papéis ou alterar a trilha. RLS habilitada nas tabelas de negócio antes de qualquer concessão. Separar proprietário de migração dos papéis de execução. Avaliar RLS forçada para proprietários, sem confiar nela contra superusuários ou papéis que ignoram RLS.
- Leituras comuns podem usar visões com direitos do invocador quando disponíveis. Nesse desenho o invocador precisa das permissões mínimas nas fontes, restritas por coluna e RLS. Se isso ampliar acesso ou contornar auditoria, retirar essa opção e mediar a operação. Nunca conceder leitura bruta da trilha ou das fontes sensíveis a usuários da aplicação.
- Para comandos e leituras críticas, preferir mediação no servidor e rotinas com execução explícita. Funções não recebem proteção automática de RLS na chamada. Verificar ação e sujeito dentro da fronteira confiável. Isolar eventual rotina com direitos do definidor em esquema não exposto, caminho de busca fixo, nomes qualificados, papel mínimo sujeito a RLS, sem execução pública. Não confiar em identificadores de autor, empresa ou aprovação enviados pelo cliente. Evitar recursão das políticas em relações auxiliares.
- O `super_admin` recebe políticas explícitas de empresa para as ações autorizadas. O limite de empresa, a proteção da autoria, o MFA, a revisão independente aplicável e a proibição de adulterar logs permanecem. Jamais transformar esse código em papel PostgreSQL.

Referências oficiais sobre [proteção da Data API](https://supabase.com/docs/guides/api/securing-your-api), [RLS no Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) e [políticas e papéis no PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

## Decisão por registro

1. Derivar a conta pela identidade Auth validada. Exigir conta vinculada, funcionário ativo, sessão admitida e não revogada, versão de acesso corrente e fator adequado. Uma alegação no token não substitui o estado atual do banco.
2. Selecionar uma atribuição vigente que cubra ação e escopo simultaneamente. Verificar permissão do perfil e exceções limitadas à atribuição. Proibição fixa ou negativa aplicável ao recurso vence concessões, inclusive de outra atribuição. Bloquear combinações incompatíveis com operador. Na dúvida, recusar.
3. Verificar o recurso de destino. Para operador, limitar a leitura ao vínculo atual e ao intervalo permitido. Na gravação exigir o próprio funcionário, vínculo na data do fato e vínculo válido agora. Para encarregado exigir obra autorizada agora e no período, com vínculo histórico do executor. Aplicar período aberto e regra vigente no envio. A configuração vigente no fato e a aplicada no envio são informações distintas.
4. Em modo descentralizado permitir envio direto e contingência justificada conforme matriz. No centralizado reservar ao encarregado. No híbrido usar a distribuição por obra e tipo. Permitir intervenção excepcional do Administrador Geral com justificativa e executor válido. Sem regra válida, bloquear. Rejeitar formulário antigo após mudança de modo.
5. Para leitura aplicar visibilidade às linhas e aos campos. Para inclusão verificar o estado proposto. Para alteração validar origem e destino. Negar exclusão direta de históricos. Não permitir que uma mudança de proprietário, lote, anexo ou exportação amplie acesso. Proteger também agregados, arquivos e canais em tempo real.

## Transações e último Administrador Geral

- **Primeira atribuição.** Provisionar sob autorização institucional independente de uso único, ligada à conta verificada com MFA. Serializar pela linha da empresa, validar que a inicialização nunca terminou e confirmar decisão, atribuição, marca permanente de conclusão e evento em uma transação. Não deduzir inicialização pela contagem zero. Recuperar desastre por procedimento próprio.
- **Alterações de autoridade.** Toda via ordinária que afete elegibilidade deve bloquear a mesma linha de empresa antes de ler o estado decisório. Incluir perfil, cargo apenas se implicar inativação funcional, conta, funcionário, vínculo Auth, MFA, suspensões, exceções, catálogo e lote. Após obter o bloqueio, reler em uma nova instrução sob isolamento de leitura confirmada. Aplicar a mudança e conferir o conjunto final antes de confirmar. Proibir escrita paralela fora do fluxo. Um simples teste de contagem na interface permite duas remoções simultâneas.
- **Invariante.** Após inicialização, preservar ao menos um titular distinto ativo e verificável com funcionário ativo, vínculo Auth confirmado, MFA válido, autoridade efetiva integral e atribuição geral vigente na empresa. Sessão aberta não é requisito para contar um titular. Convite não conta. Propor titularidade geral sem término agendado e sem exceções que retirem seus poderes silenciosamente. Impedir agendamentos que possam zerar o conjunto. Primeiro habilitar e testar o sucessor. Só então encerrar a atribuição anterior. Registrar e recusar autoelevação.
- **Limite externo.** O bloqueio local não serializa mudanças no console do Auth. Manter evidência local de verificação confiável, restringir vias externas e reconciliar eventos e divergências antes de autorizar. Em comprometimento, bloquear imediatamente inclusive o último titular, sinalizar incidente e recuperar por verificação independente. Não liberar acesso para satisfazer a contagem. Não reabrir o provisionamento.
- **Demais concorrências.** Reservar o bloqueio da empresa a mudanças de autoridade. Para lançamentos, coordenar escritores de vínculo, lotação e regra por bloqueio dos mesmos registros estáveis de conta, obra e máquina em ordem fixa. Revalidar versões e vigências antes de persistir. Deduplicar reenvios por conta e chave da operação. Usar controle de versão nas correções. Em impasse ou falha de serialização, repetir a transação inteira com limite, sem duplicar efeitos externos. Nunca manter bloqueio durante chamada de rede.

Consultar [bloqueios explícitos](https://www.postgresql.org/docs/current/explicit-locking.html) e [isolamento transacional](https://www.postgresql.org/docs/current/transaction-iso.html).

## Integrações futuras e decisões abertas

- Frota ampliará a referência de máquina com cadastro e medidor. Operações guardarão executor, autor, vínculo, regra aplicada, instante do fato, versão e envio. Correções referenciarão o original sem sobrescrita. Locações usarão a mesma obra e lotação, sem equiparar ocupação física a contrato.
- Financeiro terá fontes separadas por unidade, com valores exatos, estornos e conciliação. Custos não entram na projeção do operador. Power BI consumirá projeções mínimas por identidade dedicada, com revisão de exportações, isolamento no relatório e retenção das cópias. Um conjunto importado precisa de controles próprios.
- **A validar:** abrangência por unidade ou obra, cardinalidade de vínculos simultâneos, acumulação de perfis compatíveis, movimentação entre obras, horários locais, fechamento e contingência, revisão independente, substitutos, retenção e exposição da API. As opções e impactos constam no [plano](plano-migracoes.md).
