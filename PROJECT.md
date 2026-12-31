# N&L — Sistema Integrado de Gestão

**N&L Locações de Máquinas Pesadas · versão 0.1.0 · diagnóstico de 28/12/2026 · requisitos revisados em 29/12/2026**

A documentação e a arquitetura de monólito modular foram aprovadas com ressalvas. As fases 1.1 a 1.6 abrangem a preparação técnica, o versionamento e a validação em ambiente limpo. A fase 1.7 foi aprovada com o protótipo navegável e dados fictícios. A fase 2.1 documenta o planejamento de segurança aprovado e a fase 2.2 prepara a integração com Supabase. O desenvolvimento funcional aguarda autorização. A revisão de 28–29/12/2026 e as decisões das fases 2.3.4 e 2.3.5 prevalecem sobre propostas anteriores conflitantes. Os marcos técnicos permanecem como histórico.

## Objetivo

Centralizar a gestão administrativa, operacional e financeira da frota em uma aplicação web responsiva. A equipe deverá conseguir acompanhar onde cada máquina trabalha, quantas horas operou, quanto consumiu, quando precisa de manutenção e qual resultado financeiro gerou no período, além da situação consolidada de toda a empresa. Cada indicador deverá permitir identificar os registros de origem.

## Ponto de partida

| Área | Situação observada |
| --- | --- |
| Aplicação | Next.js 16.5.3 com App Router, React e React DOM 19.3.1 |
| Estilos | Tailwind CSS e @tailwindcss/turbopack 4.3.3, carregamento de CSS configurado em next.config.ts |
| Linguagem | TypeScript 5.9.3, modo estrito, alvo ES2017, alias @/* para src/* |
| Tipos instalados | @types/node 26.6.12, @types/react 19.3.4 e @types/react-dom 19.3.0 |
| Qualidade | ESLint 10.17.0 e eslint-config-next 16.5.3 com Core Web Vitals e TypeScript |
| Ambiente local | Node.js 26.15.1, npm 11.21.3 e Git 2.56.1.windows.2 |
| Dependências | package-lock.json no formato 3. 13 dependências diretas após a fase 2.2 |
| Integrações previstas | GitHub sincronizado na fase 1.4. Clientes Supabase na fase 2.2. Modelagem PostgreSQL em revisão. Hospedagem comercial a avaliar e Microsoft Power BI ainda previsto |

A rota `/` em `src/app/page.tsx` apresenta a N&L. O botão “Acessar painel” leva à visão geral em `/painel`. O layout raiz, os estilos globais e o ícone ficam em `src/app/`. A pasta `public/` contém cinco SVGs do modelo inicial. O README ainda aponta para `app/page.tsx` e descreve o modelo do Next.js.

Os comandos disponíveis são `npm run dev` para desenvolvimento, `npm run lint` para análise estática, `npm run typecheck` para gerar e conferir os tipos, `npm run build` para compilação e `npm start` para executar uma compilação de produção.

### Fase 1.1 — Fundação técnica verificada em 28/12/2026

O Git não identificou repositório no projeto ou nos diretórios superiores até a raiz de C:. Foi criado um repositório local em `main`, sem commits, arquivos preparados ou remotos. Naquela etapa, os 18 arquivos ainda estavam sem rastreamento.

O `.gitignore` cobre ambientes, dependências, saídas de compilação, logs e nomes comuns de chaves e credenciais. O comando `git check-ignore` confirmou os 27 caminhos de teste. Uma busca simples por padrões de segredos nos arquivos candidatos não encontrou ocorrências. Revisar o conteúdo antes do primeiro commit, pois regras por nome não detectam segredos em arquivos de código.

| Verificação local | Resultado |
| --- | --- |
| `npm run lint` | Passou, saída 0 |
| `tsc --noEmit --incremental false` (binário local) | Passou, saída 0 |
| `npm run build` | Passou, saída 0. Turbopack pré-renderizou as rotas / e /_not-found |

O build atualizou `.next/` e `next-env.d.ts`, ambos ignorados. Não houve deploy, testes de navegador ou auditoria de vulnerabilidades.

O Node.js 26.15.1 atende às faixas declaradas pelo Next.js 16.5.3 (`>=20.9.0`), npm 11.21.3 (`^20.17.0 || >=22.9.0`) e ESLint 10.17.0 (`^20.19.0 || ^22.13.0 || >=24`). As tipagens @types/node 20.19.43 descrevem APIs da linha 20 e podem omitir recursos da linha 26. A divergência não impediu as verificações atuais.

Na fase 1.1 foi proposto adotar Node.js 26.x em desenvolvimento e hospedagem, declarar a faixa em `engines.node` e alinhar @types/node à linha 26. A linha 26 consta como [LTS no Node.js](https://nodejs.org/en/about/previous-releases) e é [suportada pela Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). Nenhuma versão foi alterada.

### Fase 1.2 — Padronização e revisão pré-commit

Node.js 26.15.1 LTS (Lithium) e npm 11.21.3 permaneceram instalados. A faixa `26.x` foi declarada em `engines.node` no package.json e na entrada raiz do package-lock.json. O campo informa a versão esperada, sem instalar uma versão do Node.

A consulta ao npm identificou @types/node 26.6.12 para TypeScript a partir de 5.6, compatível com o compilador 5.9.3. Todas as versões consultadas da linha 26 exigem undici-types da linha 8. A versão 26.6.12 exige ~8.9.0. Com autorização, @types/node passou de 20.19.43 para 26.6.12 (faixa ^26.6.12) e undici-types de 6.21.0 para 8.9.0. A comparação SHA-256 das demais entradas de pacotes no lockfile confirmou que ficaram intactas. Os resultados abaixo foram verificados após a instalação.

| Verificação na árvore atual | Resultado |
| --- | --- |
| `npm audit` | 434 dependências, zero ocorrências informativas, baixas, moderadas, altas ou críticas |
| `npm run lint` | Saída 0 |
| `npx tsc --noEmit --incremental false` | Saída 0 |
| `npm run build` | Saída 0, rotas estáticas / e /_not-found |

Na branch `main`, o Git resolveu as identidades de autoria e commit. Nessa revisão ainda não havia commits, arquivos preparados ou remotos. A revisão dos 18 candidatos incluiu busca por padrões de credenciais e dados pessoais, estrutura do ícone, SVGs e origens dos pacotes. Nenhum indício de segredo foi encontrado. Os cinco SVGs em public não têm referências na aplicação atual. O README do modelo precisa de revisão futura. Repetir as verificações após qualquer mudança na árvore de pacotes.

### Fase 1.3 — Versionamento inicial

O primeiro commit local na branch `main` inclui os 18 arquivos revisados, inclusive os cinco SVGs originais de `public/`. A revisão não identificou credenciais. As pastas `node_modules/` e `.next/` e o arquivo `next-env.d.ts` permanecem ignorados.

### Fase 1.5 — Validação de instalação limpa

Em 28/12/2026, duas cópias isoladas do commit `4eff811a4bef3bf2305d715f5f96126b703aa517` no Windows, com Node.js 26.15.1 e npm 11.21.3, aceitaram `npm ci` com avisos de compatibilidade. O SHA-256 do package-lock.json permaneceu igual ao original. O lint e o build de produção passaram na primeira cópia.

Antes do primeiro build, o TypeScript falhou nas duas cópias com `TS2304: Cannot find name 'LayoutProps'` em `src/app/layout.tsx:20`. O Next.js gera os tipos das rotas localmente. A checagem passou após o build na primeira cópia e após `npx next typegen` na segunda, sem build. Em uma cópia limpa, use a sequência abaixo para verificar os tipos antes de compilar.

```sh
npm ci
npm run lint
npx next typegen
npx tsc --noEmit --incremental false
npm run build
```

A simulação `npm ci --strict-peer-deps --dry-run` falhou com `ERESOLVE` em eslint-plugin-import 2.32.0. O eslint-config-next 16.5.3 aceita ESLint a partir de 9, mas três plugins têm limites mais restritos. A instalação padrão emitiu avisos para os três. Nenhuma dependência foi alterada.

### Fase 1.6 — Estabilização técnica em 28/12/2026

Em uma cópia limpa no Windows com Node.js 26.15.1 e npm 11.21.3, os cinco comandos abaixo terminaram com código 0. O script `typecheck` reúne os dois comandos de tipos da fase 1.5. Use esta sequência nas próximas validações de instalação limpa.

| Comando | Resultado |
| --- | --- |
| `npm ci` | 349 pacotes instalados, com avisos dos três plugins abaixo |
| `npm run lint` | Sem erros ou avisos do lint |
| `npm run typecheck` | Gerou os tipos e validou o TypeScript antes do primeiro build, partindo sem .next e next-env.d.ts |
| `npm run build` | Compilou e pré-renderizou / e /_not-found |
| `npm audit` | Nenhuma vulnerabilidade conhecida reportada na árvore instalada |

### Fase 1.7 — Identidade visual e estrutura administrativa

A entrada usa uma identificação tipográfica provisória e uma ilustração SVG local. O painel abre no tema claro e permite escolher o escuro. A chave `nl-theme` no armazenamento local guarda a preferência. Com armazenamento bloqueado, a troca vale para a página atual. O idioma é pt-BR e a fonte é Geist. As variáveis de cores e medidas ficam em `src/app/globals.css`.

- **Navegação.** O layout em `src/app/painel/` usa os componentes de `src/components/admin/`. A barra lateral pode ser recolhida. Abaixo de 1024 px, o menu abre em uma janela de diálogo. Oito rotas provisórias sob `/painel/` usam os segmentos `frota`, `operacoes`, `manutencoes`, `locacoes`, `financeiro`, `documentos`, `indicadores` e `configuracoes`.
- **Demonstração.** Os exemplos em `src/modules/indicadores/demo.ts` incluem 24 máquinas e 12 meses de valores fictícios. Os cartões e a composição da frota usam o conjunto completo. O filtro e a paginação afetam somente a tabela. A seleção de 3, 6 ou 12 meses muda o gráfico e mantém os totais do mês de referência. A diferença entre receitas e despesas é ilustrativa.
- **Limites.** A indicação de sessão demonstrativa não concede acesso nem representa autenticação. Não há Supabase, persistência de registros ou movimentações reais.
- **Validação.** Lint, typecheck e build passaram. No Chrome em modo headless, o painel foi verificado em 360, 768, 1280 e 1920 px, nos dois temas, sem transbordamento horizontal da página. Foram exercitados o acesso, as nove rotas, o menu móvel, o recolhimento da barra lateral, a preferência após recarga, o filtro, a paginação e a troca de período. Não houve teste em dispositivos físicos ou outros navegadores.

### Fase 2.1 — Planejamento de acesso, permissões e auditoria

O planejamento foi aprovado em 28/12/2026; seus requisitos vigentes são os da revisão complementar de 29/12/2026. Preservam-se conta individual, acesso mínimo, lançamento móvel, possibilidade de centralização e modo híbrido, autoria original e retificações sem sobrescrita. Cargo profissional permanece independente do perfil.

O Administrador Geral (`super_admin`) tem acesso integral à empresa, administra permissões, configurações e finanças, consulta auditoria e exporta conforme controles críticos. MFA, proteção do último titular e trilha imutável na aplicação permanecem obrigatórios. O perfil não recebe privilégios técnicos de infraestrutura.

| Documento | Referência vigente |
| --- | --- |
| [Arquitetura de acesso](docs/arquitetura-acesso.md) | Perfis, escopos, MFA, revogação, RLS, interface e modos de operação |
| [Matriz de permissões](docs/matriz-permissoes.md) | Limites por função, segregação financeira e cenários de aceitação |
| [Arquitetura de auditoria](docs/arquitetura-auditoria.md) | Autoria, versões, consultas sensíveis, evidência e retenção |

Ao fim desta fase a aplicação era demonstrativa. Os testes e controles descritos permanecem futuros.

### Fase 2.2 — Integração inicial com Supabase

**Escopo.** Clientes e preparação de sessões para nl-gestao-dev, informado pelo proprietário como hospedado em São Paulo. O painel permanece público e fictício. Não há login, autorização efetiva, tabelas de negócio ou políticas RLS implementadas pela aplicação.

#### Configuração local

1. Usar Node.js 26.x e `npm ci`. Em uma cópia nova, criar `.env.local` na raiz a partir de [.env.example](.env.example) somente se o arquivo local ainda não existir.
2. Preencher `NEXT_PUBLIC_SUPABASE_URL` com a URL HTTPS do projeto em supabase.co e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a chave publicável do mesmo projeto. O Next.js pode incorporar valores públicos aos arquivos do navegador no build. Nunca usar senhas ou chaves privilegiadas aqui.
3. Confirmar a exclusão com `git check-ignore -v .env.local`. Somente o modelo fictício na raiz é exceção à regra para arquivos .env. Reiniciar o servidor e recompilar após mudanças nas variáveis.
4. O carregamento de `next.config.ts` exige as duas variáveis inclusive para `npm run dev`, `npm run typecheck` e `npm run build`. A validação em `src/lib/supabase/env.ts` recusa valores ausentes, exemplos e formatos inesperados sem imprimir o conteúdo. Não verifica a validade remota. Domínios personalizados e a pilha Supabase local não estão previstos neste formato.

#### Componentes e limites

- Em `src/lib/supabase/`, `client.ts` cria o cliente do navegador sob demanda. `server.ts` cria um cliente por requisição para leitura em Server Components com `await cookies()`. Futuras ações de autenticação precisarão de adaptador capaz de escrever cookies e cabeçalhos.
- `src/proxy.ts` aplica `src/lib/supabase/proxy.ts` a `/painel` e subrotas. O Proxy chama `getClaims()` e propaga eventuais cookies renovados à requisição e à resposta, incluindo opções e cabeçalhos de cache do SDK. Não redireciona visitantes nem concede permissões. Rever a cobertura para novas rotas privadas.
- Antes de usar dados reais, validar renovação com sessão autenticada, revogação, MFA, RLS, autorização por operação e isolamento do cache conforme a fase 2.1.

#### Resultados verificados

- Instalados `@supabase/supabase-js` 2.121.0 e `@supabase/ssr` 0.12.7. O lockfile recebeu 14 entradas de pacotes, sem remoção ou alteração nas entradas anteriores. Permanecem os avisos de compatibilidade do ESLint.
- Com a chave publicável e sem usuário, `GET /auth/v1/settings` retornou HTTP 200 e a estrutura de configurações públicas. A API de Auth está acessível. A descrição do esquema em `GET /rest/v1/` retornou HTTP 401, consistente com a [restrição da especificação OpenAPI](https://supabase.com/changelog/42949-breaking-change-removing-access-to-openapi-spec-via-the-anon-key). Não elevar privilégios para esse teste. Nenhuma resposta comprova autorização sobre tabelas, conexão SQL direta ou eficácia de RLS.
- Oito casos de configuração inválida foram rejeitados. Lint, typecheck, build e npm audit passaram. A auditoria não apontou vulnerabilidades conhecidas. Sem sessão, `/`, `/painel` e `/painel/frota` retornaram HTTP 200 no build local, sem emissão de cookies.
- Consultar [clientes SSR do Supabase](https://supabase.com/docs/guides/auth/server-side/nextjs), [cookies e cache](https://supabase.com/docs/guides/auth/server-side/advanced-guide) e [tipos de chave](https://supabase.com/docs/guides/getting-started/api-keys).


### Fase 2.3.1 — Modelagem da fundação relacional

**Somente proposta documental.** A fase 2.2 foi aprovada. Os clientes Supabase e o Proxy continuam sem autenticação funcional ou regras de acesso a dados reais. Não houve inspeção do banco remoto, criação de usuários ou geração e aplicação de migrações nesta fase.

- [Modelagem e diagrama de entidade-relacionamento](docs/modelagem-banco.md) — identidade, escopos, separação dos esquemas, RLS, transações, proteção do último Administrador Geral e integração futura dos módulos.
- [Dicionário de dados](docs/dicionario-dados.md) — chaves, tipos, vigências, referências entre entidades, restrições e índices candidatos.
- [Plano de migrações](docs/plano-migracoes.md) — dependências, decisões de negócio, testes de concorrência, homologação e recuperação.

O desenho separa conta, funcionário, cargo e atribuição de acesso. A base verificada da fase 2.3.1 é o commit `12ab5e2`. A revisão complementar abaixo atualiza os requisitos e amplia o modelo conceitual; nomes físicos, cardinalidades não confirmadas e detalhes técnicos continuam propostas. Não houve geração ou aplicação de SQL.

### Revisão complementar de requisitos — 28–29/12/2026, antes da fase 2.3.2

**Revisão documental aprovada pelo Administrador Geral em 29/12/2026.** Regras desta seção substituem as anteriores quando conflitantes. Nenhum item é anunciado como funcionalidade disponível.

- **Equipe e autonomia:** três operadores internos, um encarregado, um Administrador Geral e o proprietário. O proprietário terá visão executiva de operação e finanças, sem aprovações obrigatórias de rotina. O encarregado registra, acompanha e corrige a operação, lança despesas operacionais e fecha contratos operacionalmente no escopo autorizado, sem aprovação superior caso a caso. Pode ver seus próprios registros, valores e comprovantes necessários ao trabalho, nunca caixa, lucro, faturamento ou preços contratuais. Operador tem acesso somente às máquinas e serviços autorizados, sem dados financeiros. Terceiros não recebem contas.
- **Perfis:** manter os cinco códigos existentes; incluir capacidade executiva separada, com código aprovado na fase 2.3.4 `proprietario`, somente leitura de operação e finanças. `admin` e `financeiro` ficam disponíveis para futura delegação, não representam novas pessoas na equipe atual. Não conceder privilégios automaticamente.
- **Frota e operação:** vínculos temporais, sem associação permanente operador–máquina. Histórico de localização, obra, contratante, período e responsáveis. Distinguir execução interna e locação operada por terceiros. Operadores operam, inspecionam, cuidam da limpeza e relatam defeitos e ocorrências; descrição, instante, responsável e fotos podem compor o registro.
- **Horímetros:** registro ao final de cada serviço interno, com envio permitido em qualquer momento daquele dia e instante real da leitura separado do envio. Para terceiros, encarregado coleta as leituras disponíveis no fechamento mensal ou contratual; não exigir leitura diária nem inventar medições. Operador solicita correção; encarregado pode aprová-la no escopo e corrigir próprios registros diretamente, com valor anterior, novo valor, motivo, autor e data. Retificação de período fechado gera ajuste vinculado, sem substituir o fechamento ou valor faturado originais. Offline futuro, não implementar agora.
- **Contratos:** mensalidade fixa, franquia de horas e preço de hora excedente, vigência e condições específicas; reajustes por versão com vigência. Fechamento operacional pelo encarregado, sem revelar valores comerciais. Cálculo do faturamento no servidor; fechamento, faturamento, título a receber e recebimentos são fatos distintos.
- **Combustível e manutenção:** distinguir registrador, fornecedor e pagador por máquina/obra/contrato. Combustível pago pela contratante não é despesa N&L. Manutenção normal a cargo da N&L, exceto avaria por mau uso; responsabilidade, provas, cobrança e eventual ressarcimento separados.
- **Financeiro:** toda a empresa, com categorias e subcategorias personalizáveis, receitas, despesas, investimentos e outras movimentações, centros de custo e vínculos opcionais. Registrar despesas administrativas e operacionais sem vínculo obrigatório com máquina, obra ou contrato; um fato não deve virar dois lançamentos. Separar obrigações, baixas, recebimentos, pendências e parciais. Anexar comprovantes e preservar valores originais, histórico, retificações e estornos. Controle manual: sem bancos, extratos, credenciais bancárias ou movimentação de dinheiro. Distinguir faturamento, resultado operacional, resultado consolidado e fluxo de caixa; saldo calculado não é saldo bancário verificado.
- **Segurança:** menus, painéis, pesquisa e botões apenas para ações autorizadas; validar servidor, RLS, projeções e armazenamento privado. Não vazar valores em rede, URLs, cache ou consultas diretas. MFA individual; preferência por passkeys com PIN/biometria nativa do dispositivo condicionada a estabilidade, compatibilidade e validação do Supabase; TOTP permanece alternativa. Nunca coletar senha/PIN do dispositivo ou compartilhar contas. Sessões persistentes com duração controlada e revogação. Definir recuperação do Administrador Geral antes de produção.
- **Infraestrutura:** menor custo compatível com segurança, manter Next.js/Supabase, recursos gratuitos enquanto adequados ao desenvolvimento. Separar desenvolvimento e produção, avaliar hospedagem autorizada para uso comercial e plano Supabase antes da implantação. Backups de banco e arquivos separados, restauração testada. Preparar expansão e Power BI sem acesso bruto indiscriminado.

**Ainda a validar após a fase 2.3.4.** Delegações futuras, competência e fuso, troca de medidor, prorrateio, leituras ausentes, ajustes comerciais, indicadores e rateios, classificação de anexos, resultados do piloto de sessões, recuperação do Administrador Geral, retenção e infraestrutura de produção.

### Fases 2.3.2 e 2.3.3 — Supabase e segurança em 29/12/2026

O [inventário do Supabase e registro das correções](docs/inventario-supabase.md) reúne o diagnóstico, as evidências e os testes pendentes. A base local era o commit `1517d48`.

- **2.3.2.** Inventário de leitura concluído no único projeto atual, `nl-gestao-dev`, exclusivo para desenvolvimento e testes com dados fictícios. Manter o plano Free enquanto adequado. Reservar `nl-gestao-prod` para o sistema oficial, com criação futura autorizada separadamente. O planejamento das migrações permanece documental.
- **2.3.3-A.** O proprietário desativou o cadastro público no Auth (SEG-03). A confirmação de e-mail continua exigida.
- **2.3.3-B.** O proprietário retirou as permissões de execução indevidas de `public.rls_auto_enable()` (SEG-01 e SEG-02). O Security Advisor passou de dois avisos a zero. A conferência estrutural confirmou que o gatilho `ensure_rls` continuou ativo. O [ensaio funcional local](docs/ambiente-local-recuperacao.md#ensaio-do-gatilho-de-rls) ocorreu em 31/12/2026.
- **2.3.3-C.** Registro documental das decisões e intervenções manuais. O painel continua demonstrativo. Convites, MFA obrigatório na aplicação, controle de sessões e políticas de negócio ainda dependem de implementação e testes.

### Fase 2.3.4 — Decisões aprovadas em 29/12/2026

O proprietário aprovou as dez decisões para adoção gradual, com base no commit `d8585b7`. A primeira entrega prevista limita-se à estrutura e às permissões do banco. Esta fase registra o planejamento. Gerar arquivos de migração e aplicá-los continuam sendo duas ações sujeitas a autorizações separadas.

| ID | Decisão aprovada | Momento de adoção |
| --- | --- | --- |
| 01 | Atender somente à N&L, identificando a empresa nos registros para permitir expansão da frota, equipe, obras e unidades. Um produto multiempresa fica fora do escopo atual. | Fundação e identidade |
| 02 | Preparar os esquemas privados `cadastro`, `acesso`, `auditoria` e `operacao`, além de `api` inicialmente fechado. Negar acesso por padrão, habilitar segurança por linha (RLS) na criação de cada tabela e liberar operações individualmente após testes. | Fundação e cada tabela futura |
| 03 | Adotar `super_admin`, `proprietario`, `admin`, `financeiro`, `encarregado` e `operador`. Reservar `admin` e `financeiro` sem atribuições ou permissões operacionais até autorização futura. Nenhuma conta real nas migrações iniciais. | Catálogos |
| 04 | Separar pessoa, histórico de cargos, conta e perfil. Permitir cadastro sem conta e no máximo uma conta por pessoa interna. Cadastrar o proprietário sem vínculo empregatício fictício. Inativar desligados preservando a autoria. | Identidade |
| 05 | Preservar a identificação própria da frota se existente. Na ausência dela, usar códigos sequenciais permanentes como `NL-001`. Manter um identificador técnico independente de código, placa, série, marca e modelo. | Cadastro de máquinas |
| 06 | Permitir autorizações simultâneas entre vários operadores e máquinas e turnos distintos. Impedir serviços simultâneos para o mesmo operador ou máquina e lotação física em duas obras ao mesmo tempo. Permitir transferência no mesmo dia sem sobreposição. | Vínculos e execução dos serviços |
| 07 | Permitir várias obras ativas por encarregado e obras sem unidade na operação centralizada. O Administrador Geral gerencia substituições temporárias com início, fim, responsável e motivo. Encerrar automaticamente o acesso temporário ao fim da vigência e preservar o histórico. | Escopos e atribuições |
| 08 | Exigir MFA individual para todos, começando por TOTP. Permitir celular e computador simultâneos, revogação e confirmação de ações críticas por até cinco minutos. Adotar os [prazos do piloto](docs/arquitetura-acesso.md#piloto-de-sessões) e validar passkeys antes de eventual adoção. | Autenticação e sessões |
| 09 | Preservar originais e versões. Bloquear alterações e operações críticas se falhar o registro obrigatório. Auditar permissões, consultas financeiras sensíveis e exportações. Registrar recusas em canal independente. | Auditoria, antes de liberar operações |
| 10 | Antes da primeira aplicação, fazer backup externo protegido fora do Git, separar banco e arquivos, ensaiar restauração local isolada com dados fictícios e interromper em caso de divergência. Avaliar plano Pro antes da produção. | Recuperação e implantação |

O [plano de migrações](docs/plano-migracoes.md) relaciona as dependências e os ensaios futuros. As regras já aprovadas serão aplicadas quando o domínio correspondente for desenvolvido.

### Fases 2.3.5 e 2.3.6 — Fundação e segurança da primeira migração

Em 29/12/2026, o proprietário aprovou as [decisões TEC-01 a TEC-10 e os critérios F01 a F20](docs/primeira-migracao.md) para `nl-gestao-dev`. A fase 2.3.6 registra a aprovação. A primeira entrega planejada limita-se a cinco esquemas vazios, quatro papéis técnicos sem login, propriedade separada da auditoria e permissões iniciais restritas. O esquema `api` continuará fechado. Tabelas, contas, extensões e funcionalidades ficam para outras etapas.

### Fase 2.3.7 e preparação local — 29 e 30/12/2026

O [registro do ambiente local e da recuperação](docs/ambiente-local-recuperacao.md) reúne o diagnóstico, as instalações, o reparo do Docker e a operação do Supabase reduzido. O ambiente de teste fica fora do repositório. Somente o PostgreSQL 17.12 foi iniciado, com acesso local, 1 CPU e 768 MiB de RAM para o contêiner.

Em 30/12/2026, o proprietário aprovou a adoção gradual das [30 decisões sobre cópias externas, criptografia e gestão de chaves](docs/copias-protegidas.md). O primeiro ensaio recuperou os dados em outro banco da mesma instância. O [segundo ensaio](docs/ambiente-local-recuperacao.md#segundo-ensaio-em-instância-nova) usou um servidor novo e isolado com a origem desligada.

O [terceiro ensaio](docs/ambiente-local-recuperacao.md#terceiro-ensaio-com-cópia-externa) recuperou 12 equipamentos fictícios, 1.200 leituras e três anexos em nova instância isolada, usando somente três pacotes cifrados do Google Drive e a chave do pendrive. As 167 linhas de referência coincidiram antes e depois do reinício. A recuperação preservou as permissões, os proprietários e as restrições de acesso.

### Ensaios complementares — 30 e 31/12/2026

No [ensaio de privilégios](docs/ambiente-local-recuperacao.md#compatibilidade-de-privilégios), `postgres` recuperou dois esquemas e quatro papéis fictícios sem assumir `supabase_admin`. A herança dos privilégios dos proprietários ficou limitada à transação de restauração. As 64 linhas de comparação e os 13 resultados de acesso coincidiram após reiniciar.

**F15 aprovado localmente.** A reprodução do gatilho `ensure_rls` ativou a segurança por linha nas seis tabelas criadas por `postgres` em `public`. As futuras tabelas privadas exigem ativação explícita. No `nl-gestao-dev`, a conferência foi somente de leitura.

### Revisão técnica final da primeira migração — 31/12/2026

**F16 aprovado em `nl-gestao-dev`.** A [revalidação somente em leitura](docs/inventario-supabase.md#revalidação-do-f16) confirmou que `anon` e `authenticated` continuam sem permissão para executar `public.rls_auto_enable()` e que o cadastro público permanece fechado. O gatilho está ativo e o Security Advisor não apontou alertas.

O proprietário aprovou [MIG-01 a MIG-10](docs/primeira-migracao.md#recomendações-aprovadas-para-a-primeira-migração). A geração e a execução local da primeira migração receberam autorizações separadas.

### Fundação local e quarto ensaio de restauração — 31/12/2026

A [execução local](docs/primeira-migracao.md#critérios-de-aceitação) criou cinco esquemas vazios e quatro papéis técnicos. O proprietário conferiu e aprovou os seis blocos após a execução. A revisão de dependências e permissões por outra pessoa habilitada, prevista antes da execução, continua pendente.

**F19 atendido para a fundação local, com ressalva.** O [quarto ensaio](docs/ambiente-local-recuperacao.md#quarto-ensaio-de-restauração) recuperou a fundação em outra instância isolada. A carga inicial concedeu execução indevida da função de RLS a três papéis. O verificador interrompeu a carga antes da confirmação. O ajuste ficou restrito à restauração local. Permissões, estrutura e testes de acesso coincidiram com a origem após o reinício. A fundação ainda não contém dados de negócio ou anexos.

**TEC-09 em aberto.** A aplicação em `nl-gestao-dev` segue bloqueada. Faltam a revisão independente, a conferência do inventário e do executor, a validação das cópias protegidas do destino e as verificações de Auth, revogação de sessões e Storage. A aplicação hospedada requer autorização específica. Ver [pendências de recuperação](docs/ambiente-local-recuperacao.md#pendências-para-a-recuperação).

### Pendências e riscos

- **Compatibilidade do ESLint.** As versões estáveis consultadas no npm coincidem com as instaladas. O eslint-config-next 16.5.3 aceita ESLint >=9, mas eslint-plugin-import 2.32.0 e eslint-plugin-jsx-a11y 6.10.2 aceitam até a linha 9 e eslint-plugin-react 7.37.5 aceita a linha 9 a partir de 9.7. Nenhum dos três declara suporte à linha 10. Manter o ESLint 10.17.0, pois a [manutenção oficial da linha 9 terminou em 06/08/2026](https://eslint.org/version-support/), inclusive para correções de segurança. A pendência não impede o fluxo padrão. Antes de ativar a instalação estrita, revisar as faixas publicadas, testar a resolução estrita e repetir as verificações acima. Alterações de versões dependem de aprovação.
- **Qualidade.** Não há suíte de testes ou script de testes identificado. Planejar testes das regras de cálculo, permissões e fluxos críticos. Validar o build antes de publicar.
- **Identidade.** O favicon do modelo inicial e a identificação tipográfica provisória aguardam a identidade oficial.
- **Dados privados.** O projeto habilita `cacheComponents` e `partialPrefetching`. Ao introduzir sessões, definir quais consultas podem ser reutilizadas e testar se contas com acessos diferentes recebem somente os dados permitidos.

## Arquitetura proposta

Começar com um **monólito modular**. Uma aplicação Next.js reúne interface e operações de servidor, com regras separadas por área da empresa. Assim é possível desenvolver e publicar uma única aplicação, mantendo os cálculos de cada área independentes das telas.

Estrutura futura, a criar conforme a necessidade de cada entrega.

```text
src/
  app/                    rotas, layouts e composição das telas
    (publico)/            acesso e páginas públicas
    (gestao)/             painel e rotas internas
  modules/
    frota/                máquinas e horímetros
    operacoes/            operadores, abastecimentos e manutenção
    locacoes/             clientes, obras e contratos
    financeiro/           títulos, pagamentos, recebimentos e caixa
    indicadores/          painel e rentabilidade
    documentos/           arquivos e vínculos
    acesso/               perfis e permissões
    auditoria/            consulta do histórico
  components/ui/          componentes visuais compartilhados
  lib/                    utilitários e clientes de infraestrutura
supabase/
  migrations/             evolução do esquema, políticas e visões
tests/                    testes de integração e fluxos completos
docs/                     decisões e dicionário de indicadores
```

Os grupos de rotas organizam páginas. A autorização deve ser conferida a cada operação. Dentro de um módulo, separar componentes, regras de domínio e acesso a dados no servidor quando necessário. Usar componentes de servidor para consultas e componentes de cliente para interações. Manter testes de regras junto ao respectivo módulo.

### Dados e segurança

- **Frota.** Cada máquina terá identificador estável. Leituras, abastecimentos e manutenções apontarão para ela. Guardar momento do evento e momento do registro. Validar leituras retroativas contra as vizinhas e prever troca do medidor. Uma correção deve manter o valor original consultável.
- **Locações.** Relacionar contratantes, obras, máquinas e execução por períodos, separar condições comerciais versionadas, fechamento operacional e cálculo financeiro protegido. Validar disponibilidade, transferências, prorrateio e ajustes.
- **Financeiro.** Separar valores previstos dos pagamentos e recebimentos efetivos. Usar valores decimais exatos e transações para alterações relacionadas. Permitir vínculos opcionais com máquina, obra, contrato ou centro de custo, inclusive lançamentos gerais sem esses vínculos. Definir o rateio de custos compartilhados antes de calcular rentabilidade.
- **Acesso.** Propor Supabase Auth para sessões e políticas por linha (RLS) no PostgreSQL para limitar quais registros cada perfil pode ler ou modificar. Guardar chaves privilegiadas no servidor. Restringir documentos e fotos por vínculo e permissão. Registrar autor, ação, horário e referência do registro afetado em histórico protegido.
- **Indicadores.** Definir fórmula, unidade, período, fonte e responsável por cada indicador. Fornecer ao Power BI visões de leitura com apenas os campos necessários. Conferir totais com os registros operacionais e financeiros.

## Roteiro proposto

| Fase | Entrega | Critério de conclusão |
| --- | --- | --- |
| 0. Diagnóstico | Inventário e proposta de arquitetura | Proprietário revisa e aprova o escopo inicial |
| 1. Fundação | Git local e ambiente Node alinhados, mapear perfis e prototipar navegação com dados fictícios | Validar fluxo em celular e computador, tipos, lint e build |
| 2. Acesso e histórico | Supabase, migrações, autenticação, permissões no servidor e no banco, auditoria | Testar operações permitidas e negadas e rastrear uma alteração |
| 3. Frota | Cadastro e inativação de máquinas, horímetros e painel inicial | Consultar histórico por máquina e corrigir leitura sem apagar a anterior |
| 4. Operações | Operadores, abastecimentos, consumo, manutenções preventivas e corretivas, documentos e fotos | Conferir consumo e próxima revisão com um cenário conhecido e validar acesso aos anexos |
| 5. Locações | Clientes, obras e contratos | Rastrear a alocação de uma máquina por período e validar conflitos |
| 6. Finanças | Contas a pagar e receber, baixas, estornos e fluxo de caixa | Conciliar saldos previstos e realizados, incluindo baixas parciais |
| 7. Análise | Painel administrativo, rentabilidade individual e Power BI | Reproduzir indicadores a partir de lançamentos de referência |
| 8. Produção | Homologação, restauração de banco e arquivos, monitoramento e avaliação de hospedagem comercial | Validar recuperação e acessos e obter autorização antes da publicação |

## Decisões para a primeira entrega

Confirmar se a frota já utiliza códigos próprios antes de aplicar a decisão 05. Validar as delegações futuras da matriz e o tratamento das trocas de horímetro. A autorização de correção do encarregado no próprio escopo já está confirmada; o fluxo técnico de revisão continua por validar. Recomenda-se validar primeiro uma máquina fictícia com leituras de 1.200 e 1.208 horas. O painel deverá indicar 8 horas trabalhadas. Uma retificação da segunda leitura para 1.207 deverá atualizar o total para 7 horas e preservar o registro original, o autor e o motivo.
