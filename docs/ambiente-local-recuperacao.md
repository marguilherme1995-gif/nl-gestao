# Ambiente local e ensaios de recuperação

**Atualizado em 30/12/2026 · Primeiro ensaio na base `644cd94` · Segundo ensaio na base `642e3d7`**

**F19 está parcialmente validado e TEC-09 permanece aberto.** A mesma cópia de dados e arquivos fictícios foi restaurada primeiro em outro banco do servidor de origem e depois em uma [instância nova e isolada](#segundo-ensaio-em-instância-nova). Os dois ensaios foram locais. Nenhuma migração da N&L foi gerada ou aplicada e o Supabase hospedado permaneceu inalterado.

## Ambiente de testes

O diagnóstico da fase 2.3.7 encontrou um computador com Windows 10 Pro 22H2, 8 GB de RAM, 12 processadores lógicos, virtualização habilitada no firmware e dois SSDs físicos. WSL e Plataforma de Máquina Virtual estavam desativados. A preparação priorizou menor consumo, sem expansão de hardware.

| Componente | Configuração verificada em 29–30/12/2026 |
| --- | --- |
| Windows e WSL | WSL 3.0.5.0, distribuição do Docker em WSL 2 e kernel Linux 6.18.58.1. Hipervisor ativo após reinicialização |
| Limites da máquina virtual | `.wslconfig` no perfil do usuário com `memory=2GB`, `processors=2` e `swap=1GB`. Os limites são compartilhados pelas distribuições WSL 2 |
| Docker | Docker Desktop 4.103.0, Engine e cliente 29.10.2, Compose 5.8.1 e BuildKit 0.35.2. Contexto local `desktop-linux` |
| Ferramentas | Supabase CLI 3.8.0 e binários PostgreSQL 17.12 no PATH do usuário, incluindo `psql`, `pg_dump` e `pg_restore`. Sem serviço permanente do PostgreSQL no Windows |
| Pasta independente | `D:\NL\ambiente-local\nl-reduzido`, com acesso restrito e sem vínculo com o projeto remoto. Migrações automáticas e carga inicial desativadas em `supabase/config.jsonc` |
| Banco | Imagem `public.ecr.aws/supabase/postgres:17.12.0.012`, PostgreSQL 17.12, volume persistente `supabase_db_nl-reduzido-privado` |
| Contêiner | `supabase_db_nl-reduzido` com início manual, 1 CPU, 768 MiB de RAM e até 256 MiB adicionais de swap. Escuta exclusiva em `127.0.0.1:54322` no Windows |
| Serviços | Somente o banco. Studio, Auth, Storage, Realtime, Data API, funções, análise, e-mail local e pool de conexões permaneceram desligados |

### Recuperação do Docker

Após a reinicialização, o Docker apresentou inconsistência na página 4 do arquivo `cache.db` do BuildKit. O Windows também registrou uma falha de driver `0x0000009F`. A causa comum não foi comprovada.

Com o Docker parado, os discos virtuais e as preferências foram copiados para `D:\NL\recuperacao-docker-20261229` e verificados por SHA-256. O cache inconsistente foi isolado em uma cópia de trabalho. O sistema de arquivos foi conferido e a cópia reparada foi ativada com preservação do disco original. O contêiner `hello-world` terminou com código zero antes e depois de reiniciar o Docker. O BuildKit voltou a responder. Esse material serve à recuperação do Docker e é separado das cópias lógicas do banco.

### Como usar o ambiente existente

1. Abrir o Docker Desktop e verificar se o contexto é `desktop-linux`. Conferir o nome do contêiner, o volume e a porta da tabela acima antes de iniciar. Interromper em caso de divergência.
2. Iniciar somente com `docker --context desktop-linux start supabase_db_nl-reduzido`. Conferir em `docker --context desktop-linux ps` o estado saudável e a publicação em `127.0.0.1:54322`. Não usar dados reais.
3. Ao terminar, conferir se não há outras sessões de teste e parar com `docker --context desktop-linux stop supabase_db_nl-reduzido`. Preservar o volume.

**Cuidado com a porta.** O primeiro contêiner criado pela CLI publicou a porta em todas as interfaces. Ele foi parado e mantido com o nome `supabase_db_nl-reduzido-inicial`, sem reinício automático. Não iniciá-lo. O contêiner ativo nos testes foi recriado com vínculo explícito ao endereço local e volume novo. Evitar recriar o ambiente com comandos genéricos da CLI que possam perder os limites e a restrição de rede.

Na validação inicial, as 100 consultas de leitura passaram e a identificação da instância permaneceu igual após reiniciar o contêiner. O banco consumiu cerca de 54 MiB em repouso e 84 MiB na amostra de consultas leves. Ao final do primeiro ensaio, o contêiner usava 107,9 MiB e não houve evento de falta de memória. Essas medições excluem o restante do Docker e do WSL. O Windows chegou a ter cerca de 625 MiB disponíveis após a preparação. Reavaliar a memória antes de ativar outros serviços.

## Primeiro ensaio na mesma instância

Em 30/12/2026, os bancos `ensaio_nl_origem_20261230_081548` e `ensaio_nl_destino_20261230_081548` foram criados a partir de `template0` na mesma instância, sem permissão pública de conexão. O destino estava vazio. A origem recebeu somente o esquema de teste `simulado` e dados fictícios.

1. O `pg_dump` gerou uma cópia lógica em formato personalizado. Três anexos de texto foram compactados separadamente. A cópia, incluindo catálogo e compactação, levou 528 ms.
2. As somas SHA-256 do arquivo de banco, catálogo e pacote de anexos foram conferidas antes da restauração.
3. O `pg_restore` restaurou a cópia em transação única com interrupção em caso de erro. Os anexos foram extraídos em pasta separada. A restauração levou 266 ms, incluindo a extração e excluindo a validação posterior.
4. As duas bases foram comparadas. O destino foi conferido novamente após os testes negativos. Os bancos foram preservados no volume e o contêiner e o Docker foram encerrados normalmente.

| Verificação | Resultado |
| --- | --- |
| Conteúdo | 12 equipamentos, 1.200 leituras e 3 registros de anexos nas duas bases. SHA-256 dos registros ordenados coincidente em cada tabela. Nenhuma leitura órfã |
| Arquivos | Os três anexos restaurados coincidiram com os originais e com os hashes registrados no banco |
| Estrutura e privilégios | 167 linhas de comparação equivalentes, incluindo colunas, índices, restrições, sequências, propriedade, políticas e acessos. Em duas tabelas e duas sequências, a permissão explícita do proprietário passou ao padrão implícito equivalente. Conferidos os direitos efetivos de `postgres`, `anon`, `authenticated` e `service_role` |
| Segurança por linha (RLS) | Habilitada nas três tabelas. O proprietário viu 12 equipamentos. O papel `authenticated` viu os seis do setor A e nenhum do B |
| Acessos negados | Em cada base, `anon` não pôde consultar equipamentos e `authenticated` não pôde consultar leituras nem alterar equipamentos. As três tentativas retornaram `42501` |
| Integridade | As duas bases recusaram referência inexistente (`23503`), horas negativas (`23514`) e código duplicado (`23505`). As transações de teste não foram confirmadas |

As durações são amostras locais. Não definem metas de recuperação para produção.

### Evidências fora do Git

Pasta restrita no segundo SSD, `D:\NL\ensaio-recuperacao-20261230_081548`. Manter os arquivos de recuperação fora do repositório.

- `backup/simulado.dump`, `backup/catalogo.txt` e `backup/anexos.zip` contêm a cópia, o catálogo e os arquivos.
- `SHA256SUMS.txt` permite reconferir os três arquivos de backup. As pastas `origem` e `restaurado` permitem comparar os anexos.
- `RELATORIO.md`, `comparacao-validada.txt`, `tempo-backup-ms.txt` e `tempo-restore-ms.txt` registram resultados e tempos.

## Segundo ensaio em instância nova

Em 30/12/2026, o servidor do primeiro ensaio permaneceu desligado. Seu identificador foi consultado com o volume montado somente para leitura. O destino usou PostgreSQL 17.12 em volume próprio inicialmente vazio, sem rede, portas publicadas ou montagem da origem. O identificador do novo servidor era diferente do anterior e permaneceu estável após dois reinícios.

Os três arquivos do backup anterior passaram na conferência SHA-256 antes e depois do ensaio. O banco `ensaio_nl_restaurado` foi criado a partir de `template0`, sem permissão pública de conexão. A cópia do arquivo lógico para o destino, a conferência do hash, a restauração com `pg_restore` em transação única e a extração dos anexos levaram **521 ms**. A medição exclui o preparo do servidor e a validação posterior. Não define o prazo de recuperação em produção.

| Verificação | Resultado após a restauração e os reinícios |
| --- | --- |
| Comparação com a referência do primeiro ensaio | 167 linhas idênticas, incluindo colunas, índices, restrições, sequências, proprietários, políticas e privilégios efetivos |
| Dados e arquivos | 12 equipamentos, 1.200 leituras e três registros de anexos com os mesmos hashes por tabela. Nenhuma leitura órfã. Os três arquivos coincidiram com os originais e os hashes gravados no banco |
| RLS e acessos | RLS ativa nas três tabelas. `authenticated` viu seis equipamentos do setor A e nenhum do B. As três tentativas de acesso indevido do primeiro ensaio voltaram a ser recusadas com `42501` |
| Integridade | Referência inexistente, horas negativas e código duplicado voltaram a ser recusados com `23503`, `23514` e `23505`, respectivamente. Os dados permaneceram intactos |

### Papéis globais e propriedade

A imagem já fornecia `postgres`, `anon`, `authenticated` e `service_role`. A restauração principal comprovou os acessos desses papéis no esquema `simulado`. Para testar a recuperação de papéis ausentes, o ensaio usou três papéis fictícios de origens temporárias isoladas. Suas definições foram exportadas separadamente com `pg_dumpall --roles-only --no-role-passwords` e restauradas antes dos objetos no banco auxiliar `ensaio_perfis`.

- `f19_usuario` herdou de `f19_leitura` a consulta de dois registros. A inserção foi recusada e o papel não tinha permissão de atualização ou exclusão.
- `f19_dono` recuperou a propriedade do esquema, da tabela, da sequência e do índice primário. `f19_usuario` continuou sem acesso a esse esquema e à tabela.
- Os três papéis permaneceram sem login ou poderes administrativos. São exemplos de teste, distintos dos quatro papéis planejados para a fundação.

**Limitação administrativa.** A tentativa de restaurar os atributos globais com `postgres` falhou por falta de permissão e a transação foi revertida. As operações administrativas necessárias usaram `supabase_admin` somente no destino local isolado. `postgres` permaneceu como concedente da associação. A compatibilidade com os privilégios disponíveis no ambiente hospedado continua pendente.

### Recursos e evidências do segundo ensaio

Com limite de 1 CPU e 768 MiB, o contêiner usava 59,45 MiB na leitura após o último reinício, sem evento de falta de memória. O contêiner `nl-f19-20261230-082912` encerrou com código zero. O volume `nl-f19-20261230-082912-dados` foi preservado e o Docker Desktop foi encerrado.

As evidências ficam fora do Git em `D:\NL\ensaio-instancia-nova-20261230_082912`. A cópia principal permanece na pasta do primeiro ensaio.

1. Conferir os 20 arquivos listados em `SHA256SUMS.txt`. Consultar `RELATORIO.md` e `instancias.txt` para verificar o procedimento e o isolamento.
2. Comparar os pares `comparacao`, `recusas`, `perfis` e `dono` com sufixos `-inicial.txt` e `-reinicio.txt`. Os arquivos de cada par foram idênticos. As 167 linhas de `comparacao-reinicio.txt` coincidiram com `comparacao-validada.txt` do primeiro ensaio.

## Pendências para a recuperação

- **F19 — validação parcial.** Repetir a restauração isolada com as estruturas da N&L quando disponíveis e autorizadas. Conferir papéis, associações, proprietários, privilégios, políticas, referências e arquivos aplicáveis com dados fictícios. Validar as permissões necessárias ao executor.
- **TEC-09 — em aberto.** O segundo SSD está no mesmo computador. Manter cópias independentes e protegidas fora da máquina e do Git, separando banco e arquivos. Testar a restauração dessas cópias. Confirmar a criptografia e definir responsáveis, periodicidade, retenção, perda tolerável e prazo de recuperação.
- **Ambiente hospedado.** Os ensaios cobriram anexos locais. Antes de qualquer aplicação remota, validar os serviços aplicáveis, incluindo Auth, revogação de sessões e Storage. Reconferir SEG-01 a SEG-03 e comparar o destino com o [inventário do Supabase](inventario-supabase.md).
- **Estação de trabalho.** Permanecem pendentes a investigação da falha de driver do Windows, do controlador multimídia e da atualização dos certificados do Secure Boot.
- **Primeira migração.** F01 a F18 e F20 permanecem pendentes. O ensaio parcial não libera a aplicação. Seguir os [critérios de aceitação](primeira-migracao.md#critérios-de-aceitação) e o [plano de migrações](plano-migracoes.md). A geração e a aplicação exigem autorizações separadas.
