# Ambiente local e ensaios de recuperação

**Atualizado em 31/12/2026 · Bases dos três primeiros ensaios — `644cd94`, `642e3d7` e `0850efb` · Ensaios complementares — `ce64ccb` · Quarto ensaio — base Git `c8588a4`**

**F19 atendido para a fundação local com ajuste na restauração. TEC-09 em aberto.** Os três primeiros ensaios recuperaram dados fictícios. O [terceiro](#terceiro-ensaio-com-cópia-externa) usou pacotes externos do Drive. Após os ensaios de [privilégios](#compatibilidade-de-privilégios) e [RLS](#ensaio-do-gatilho-de-rls), a primeira migração foi aplicada somente no laboratório. O [quarto ensaio](#quarto-ensaio-de-restauração) recuperou a fundação a partir de duas cópias locais cifradas. O Supabase hospedado permaneceu inalterado.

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

## Criptografia local e cópia externa

Em 30/12/2026, o proprietário aprovou a adoção gradual das [decisões BKP, CRIP e CHV](copias-protegidas.md). As duas cópias da chave privada de desenvolvimento, protegidas por frase-senha, passaram por testes individuais. O ensaio local de criptografia usou a cópia do SSD e a recuperação externa usou a do pendrive.

**CRIP-09.** O age 1.4.0 cifrou três pacotes com a chave pública de desenvolvimento. A abertura local em memória reproduziu os originais byte a byte, com SHA-256 idêntico. Os 23 arquivos dos manifestos dos ensaios anteriores passaram na verificação antes e depois. O teste de criptografia precedeu o envio e não envolveu uma nova restauração de banco.

| Pacote | Conteúdo fictício | Entradas | Bytes cifrados |
| --- | --- | ---: | ---: |
| `banco.zip.age` | Cópia lógica principal e duas cópias auxiliares para testar privilégios e propriedade | 3 | 24.331 |
| `anexos.zip.age` | Arquivos de texto vinculados aos equipamentos | 3 | 2.200 |
| `auxiliares.zip.age` | Catálogo, definições e inventário de papéis, referências de comparação e manifesto interno | 9 | 14.834 |
| **Total** | | **15** | **41.365** |

Os pacotes originais somavam 36.388 bytes. A cifragem levou 33,63 ms com pico de 7,12 MiB de RAM. A abertura local levou 48,155 s incluindo a digitação, com 1,719 s de CPU e pico de 265,05 MiB. O manifesto local do CRIP-09 cobre oito arquivos.

**Transferência.** Somente os três pacotes cifrados seguiram para o Google Drive, em pastas separadas por finalidade dentro do mesmo ensaio de desenvolvimento. Os hashes SHA-256 e os tamanhos conferiram após o envio. As seis pastas e os três arquivos estavam restritos ao proprietário, sem acesso público ou por link. As permissões foram reconferidas na recuperação. A identidade privada, a frase-senha e os arquivos abertos permaneceram fora do Drive.

## Terceiro ensaio com cópia externa

**Resultado em 30/12/2026 — aprovado para o cenário fictício.** A recuperação usou exclusivamente os três pacotes baixados do Drive e a identidade protegida lida diretamente do pendrive. Os bancos anteriores, os pacotes originais do SSD e a identidade privada local ficaram fora da recuperação.

1. Os hashes dos três downloads coincidiram com os metadados do Drive e os valores registrados no envio. O age autenticou os pacotes. As 15 entradas dos ZIPs e os 12 hashes do manifesto interno foram verificados antes da carga.
2. A nova instância PostgreSQL 17.12 usou volume próprio inicialmente vazio, sem rede ou portas publicadas, com 1 CPU e 768 MiB. O identificador era diferente dos anteriores. Os dois bancos e os três papéis de teste estavam ausentes.
3. A restauração dos papéis fictícios e das associações precedeu a criação dos dois bancos a partir de `template0`, com conexão pública revogada. Após conferir os três arquivos lógicos no contêiner, cada execução de `pg_restore` usou uma transação única com parada em caso de erro. A recuperação de atributos e proprietários exigiu privilégios administrativos locais.
4. A comparação dos dados e permissões com as referências do pacote auxiliar foi repetida após reiniciar a instância.

| Verificação | Resultado observado |
| --- | --- |
| Dados e referências | 12 equipamentos, 1.200 leituras, três registros de anexos e três arquivos. Nenhuma leitura ou anexo órfão. Os hashes dos anexos conferiram com o banco |
| Estrutura e conteúdo | 167 de 167 linhas idênticas, incluindo hashes das tabelas, colunas, restrições, índices, sequências, proprietários, políticas e privilégios |
| Segurança por linha | RLS ativa nas três tabelas. `authenticated` viu seis equipamentos do setor A e nenhum do B |
| Acessos negados | Quatro recusas com `42501`. `anon` não leu equipamentos. `authenticated` não leu medições nem alterou equipamentos. O usuário fictício não inseriu registros na tabela auxiliar |
| Integridade | Referência inexistente, horas negativas e código duplicado foram recusados com `23503`, `23514` e `23505`. Os testes de escrita foram revertidos |
| Papéis e propriedade | Os três papéis recuperados permaneceram sem login ou poderes administrativos. Leitura herdada, propriedade dos objetos e restrições de escrita conferiram. Os atributos e as associações gerenciados coincidiram com a referência |
| Persistência | Identificador da instância preservado. Cinco pares de resultados idênticos antes e depois do reinício, cobrindo comparação geral, recusas, perfis, propriedade e papéis gerenciados |

### Desempenho do terceiro ensaio

| Etapa | Medição |
| --- | --- |
| Preparo do contêiner até ficar saudável | 6,191 s |
| Descriptografia concluída, incluindo três digitações | 44,057 s decorridos, 1,844 s de CPU e pico de 264,91 MiB de RAM do age |
| Carga dos bancos e papéis, incluindo cópia e conferência dos arquivos | 1,660 s, dos quais 0,391 s nas três chamadas de `pg_restore` |
| CPU do contêiner durante a carga | 0,721 s |
| Validação inicial, reinício e nova validação | 1,554 s, 5,791 s e 1,724 s, respectivamente |
| Pico de memória do contêiner até a primeira validação | 241,23 MiB incluindo cache, sem eventos de falta de memória |

O Windows inicialmente não reconheceu o pendrive. Após a reconexão, o dispositivo estava saudável. A primeira tentativa de abertura terminou antes da extração, sem causa confirmada. A segunda foi concluída. As medições excluem a tentativa interrompida, a espera pelo dispositivo e a transferência completa. A conferência dos papéis gerenciados foi separada. Esses tempos não demonstram o cumprimento do RTO.

**Encerramento e evidências.** O contêiner terminou com código zero, o volume foi preservado e o Docker Desktop foi encerrado. O relatório local e o manifesto do terceiro ensaio cobrem 43 arquivos fora do Git. O material extraído inclui dados fictícios em aberto em área de acesso restrito. Os originais e as evidências dos ensaios anteriores foram preservados.

## Compatibilidade de privilégios

**30/12/2026 — recuperação local com `postgres`.** O ensaio usou dois bancos na mesma instância nova de PostgreSQL 17.12, dois esquemas e quatro papéis fictícios. O executor não assumiu `supabase_admin`. O `postgres` local tinha `BYPASSRLS` e leitura por `pg_read_all_data`. Por isso, os testes de acesso usaram papéis restritos. Ainda é preciso conferir essas capacidades e associações no executor que fará a recuperação do destino.

| Etapa | Resultado e limite |
| --- | --- |
| Criação dos papéis | Reaplicar em bloco os atributos administrativos falhou com `42501`. Entre os atributos testados individualmente, apenas a alteração de `NOSUPERUSER` foi recusada. Para papéis novos, a criação sem login e sem herança seguida da conferência dos atributos restritivos funcionou. |
| Separação da origem | A cópia lógica do banco e os papéis globais foram tratados separadamente. Para simular papéis ausentes na mesma instância, o ensaio renomeou apenas os quatro papéis fictícios de origem e recriou os nomes com novos identificadores. As quatro linhas de origem foram preservadas. |
| Restauração | A carga direta falhou ao criar um tipo em esquema já transferido ao proprietário. A transação foi revertida. Uma quebra de linha no nome do banco impediu a conexão seguinte. Corrigida a transmissão, `postgres` herdou os direitos dos dois donos apenas durante a carga, em transação única. A herança foi retirada e conferida antes da confirmação. |
| Falha e colisão | A falha induzida (`22012`) e a colisão de esquema (`42P06`) preservaram o estado anterior. Uma falha durante a herança temporária também reverteu a concessão e a tabela de teste. |
| Comparação | As 64 linhas de comparação e os 13 resultados de acesso coincidiram na origem, na restauração e após reinício. Em cada rodada, o banco recusou 11 operações (`42501`), a RLS permitiu ao leitor ver apenas uma das duas linhas e a conferência final confirmou a retirada das associações temporárias de teste. |

O teste demonstrou uma forma de recuperar objetos fictícios. No [quarto ensaio](#quarto-ensaio-de-restauração), a recuperação da fundação dispensou a herança temporária e manteve a separação da auditoria prevista em TEC-03. A imagem local veio sem `ensure_rls` e sem a função associada, o que motivou o ensaio seguinte.

## Ensaio do gatilho de RLS

**31/12/2026 — F15 aprovado localmente para tabelas criadas por `postgres`.** A tabela de controle em `public` ficou sem RLS na imagem original e foi revertida. Somente no laboratório, `postgres` reproduziu `public.rls_auto_enable()` e `ensure_rls`. A definição, os proprietários, os eventos e as permissões foram comparados com o [inventário remoto](inventario-supabase.md#conferência-do-gatilho-em-31122026). No projeto hospedado houve apenas leitura.

| Cenário | Resultado por rodada |
| --- | --- |
| Criação em `public` | RLS automática em seis de seis tabelas, sem política inicial e sem RLS forçada. Os casos cobriram tabela comum, `CREATE TABLE AS`, `SELECT INTO`, tabela particionada, partição e nome com espaços. |
| Outros esquemas | As três tabelas privadas e a temporária ficaram fora da atuação do gatilho. A ativação explícita em uma tabela privada funcionou na mesma transação de criação. |
| Visibilidade | O proprietário viu duas linhas por tabela consultada. Mesmo com permissões de leitura e inserção, `anon` e `authenticated` viram zero linhas nas cinco consultas sem política. Com uma política fictícia, `authenticated` viu somente a linha autorizada e `anon` continuou sem resultados. |
| Acessos negados | Seis recusas `42501`. Para cada papel, o esquema impediu a criação de tabela, a função recusou a execução direta e a RLS bloqueou a inserção. |
| Outro proprietário | O dono da função não herdava os direitos do criador da tabela. A tentativa de habilitar RLS falhou com `42501` e a criação foi cancelada sem deixar tabela desprotegida. |

Após reiniciar, a instância manteve o identificador e os metadados do gatilho. A repetição da matriz, das recusas e do teste com outro proprietário produziu resultados idênticos. As transações de teste foram revertidas. A função e o gatilho reproduzidos permanecem no volume isolado. Ao usar uma imagem nova, conferir a presença desses objetos antes de repetir o ensaio.

### Recursos e evidências dos ensaios complementares

Cada ensaio usou seu próprio volume novo, sem rede nem portas publicadas, com 1 CPU, 768 MiB de RAM e até 256 MiB adicionais de swap. Ambos terminaram com saída zero, sem falta de memória, com os volumes preservados e o Docker Desktop encerrado.

| Ensaio | Pico observado antes do reinício | Reinício até ficar saudável | Evidências conferidas fora do Git |
| --- | ---: | ---: | --- |
| Privilégios | 255,66 MiB | 5,937 s | 33 de 33 arquivos em `D:\NL\ensaio-privilegios-20261230_143256` |
| F15 | 210,39 MiB | 5,732 s | 20 de 20 arquivos em `D:\NL\ensaio-f15-20261231_091945` |

Em cada pasta restrita, comparar os arquivos com `SHA256SUMS.txt` e consultar `RELATORIO.md`. Para privilégios, comparar `base`, `volta`, `reinicio` e os resultados de acesso. Para F15, comparar os catálogos local e remoto, a matriz e as recusas antes e depois do reinício. A cópia lógica fictícia do teste de privilégios ficou sem cifragem na pasta local. A cópia levou 159 ms e a carga bem-sucedida, 192 ms. Esses tempos não medem o prazo total de recuperação.

## Quarto ensaio de restauração

**31/12/2026 — fundação recuperada em instância nova.** O laboratório de origem permaneceu desligado. O ensaio usou as cópias locais do banco e dos papéis feitas após a [aceitação da primeira migração](primeira-migracao.md#critérios-de-aceitação). O proprietário desbloqueou a identidade protegida no pendrive. Os tamanhos e os resumos SHA-256 coincidiram com as referências antes e depois da abertura. A migração não foi reaplicada.

### Escopo e método

- PostgreSQL 17.12 em contêiner com volume novo, sem rede ou portas publicadas, com 1 CPU e 768 MiB de memória. A identidade da instância diferiu da origem e permaneceu igual após o reinício.
- A comparação prévia identificou 175 das 187 entradas do banco e 14 papéis já equivalentes na imagem. A restauração preservou esses itens, recriou os quatro papéis técnicos da N&L e recuperou as 12 entradas restantes. Eram cinco esquemas, quatro conjuntos de privilégios padrão, a função de RLS, suas permissões e o gatilho.
- O executor `postgres` trabalhou sem superusuário e sem assumir `supabase_admin`. Durante a transação, pôde assumir os dois proprietários com `SET` e sem `INHERIT`. Os vínculos temporários foram retirados e conferidos antes da confirmação. Permaneceram apenas as quatro associações administrativas automáticas previstas para os papéis da fundação.

### Correção das permissões da função de RLS

A primeira comparação foi revertida porque o verificador não previa a linha vazia devolvida por `set_config`. Após ajustar a leitura dessa linha, a comparação revelou uma divergência de segurança. A definição de `public.rls_auto_enable()` era idêntica à da origem, mas os privilégios padrão de `postgres` em `public` concediam `EXECUTE` diretamente a `anon`, `authenticated` e `service_role` na criação da função. A revogação de `PUBLIC` presente na cópia deixou as três concessões diretas ativas.

A conferência impediu a confirmação e o catálogo voltou ao estado inicial. Uma transação de teste reproduziu a divergência. Na recuperação corrigida, o executor retirou `EXECUTE` dos três papéis somente nessa função, dentro da transação. A simulação corrigida passou e foi revertida antes da única carga confirmada. As configurações globais, a origem, os pacotes cifrados e o ambiente hospedado permaneceram intactos.

**Controle para repetir a recuperação.** Em restaurações equivalentes, conferir o proprietário, a definição, o gatilho e os privilégios efetivos da função, inclusive os recebidos diretamente ou por `PUBLIC`. Verificar que somente o proprietário consta na lista de permissões da função e que os três papéis não podem executá-la. Repetir o ajuste específico quando o mesmo padrão estiver presente. Reverter e investigar qualquer divergência antes de confirmar. A assinatura da definição, isoladamente, não detecta esse problema.

### Resultados antes e depois do reinício

| Conferência | Resultado observado |
| --- | --- |
| Antes da confirmação | Executor e limites da sessão corretos. As 81 linhas da matriz e as duas linhas da referência F15 coincidiram com a origem. |
| Estrutura e vínculos | Cinco esquemas vazios, quatro papéis sem login e auditoria com proprietário exclusivo. As 35 combinações de acesso aos esquemas e os 28 caminhos entre papéis coincidiram. |
| Privilégios | As 30 tentativas de criação por não proprietários foram recusadas com `42501` em cada rodada. Os 20 objetos fictícios começaram com direitos exclusivos do dono. |
| Políticas e gatilho | Nos cinco esquemas com RLS explícita, `authenticated` viu zero linhas sem política e uma com a política de teste. `anon` viu zero. A escrita indevida foi recusada. O gatilho ativou RLS nos seis casos em `public`. As sondas foram revertidas. |
| Persistência | Oito pares de evidências idênticos. A nova exportação lógica do banco e dos papéis sem senhas coincidiu com a origem nas duas rodadas, preservando a ordem e normalizando quebras de linha e marcadores aleatórios das ferramentas. |

O preparo levou 5,915 s, a carga confirmada 122 ms e o reinício 5,627 s. Os picos de memória do contêiner foram 221,02 MiB e 67,70 MiB, respectivamente antes e depois do reinício, sem falta de memória. A duração da carga exclui a abertura dos pacotes e as demais etapas de recuperação. A área temporária dos pacotes abertos estava ausente após o reinício. O contêiner encerrou com código zero, o volume foi preservado e o Docker Desktop foi encerrado.

**Evidências locais.** Na pasta restrita `D:\NL\ensaio4-fundacao-20261231_1401`, conferir os 42 arquivos com `SHA256SUMS.txt`. Consultar `RELATORIO.md`, `alerta-f15.txt`, `reversao-acl.json` e `precommit.txt` para a divergência e a correção. Comparar `comparacao-inicial.json` e `comparacao-reinicio.json` com as matrizes e recusas das duas rodadas. Manter os pacotes e as evidências fora do Git.

## Pendências para a recuperação

- **F19 — atendido para a fundação local com ressalva.** Preservar a conferência das permissões da função na recuperação. O terceiro ensaio cobriu dados e anexos fictícios externos. A fundação recuperada no quarto não tinha tabelas de negócio, anexos ou referências entre eles. Repetir a validação com dados fictícios e arquivos vinculados quando essas estruturas existirem.
- **TEC-09 — em aberto.** Revalidar o [inventário](inventario-supabase.md), os privilégios e as associações do executor em `nl-gestao-dev`. Preparar e validar cópias externas protegidas do estado anterior do destino, separando banco e arquivos. Conferir a recuperação de papéis, permissões, referências e configurações aplicáveis. Interromper diante de divergências.
- **Serviços hospedados.** Verificar Auth, revogação de sessões e Storage. As sondas de PostgreSQL não exercitaram esses serviços. O [F16](inventario-supabase.md#revalidação-do-f16) conserva a evidência anterior. Reconferir SEG-01 a SEG-03 antes e depois de eventual aplicação hospedada.
- **Operação e chaves.** Confirmar a guarda física e a contingência de acesso com o proprietário. Testar a rotina de cópias, a expiração e as [metas por ambiente](copias-protegidas.md#frequência-e-metas). Ainda falta proteger uma cópia dos dados contra alterações ou mantê-la desconectada. Os quatro ensaios usaram o mesmo computador.
- **Estação de trabalho.** Permanecem pendentes a investigação da falha de driver do Windows, do controlador multimídia e da atualização dos certificados do Secure Boot.
- **Primeira migração.** A revisão independente de dependências e permissões segue pendente. A aplicação hospedada continua bloqueada e exige autorização específica. F20 dependerá da comparação posterior do Security Advisor com o inventário. Ver os [critérios de aceitação](primeira-migracao.md#critérios-de-aceitação) e o [plano de migrações](plano-migracoes.md).
