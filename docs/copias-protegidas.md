# Cópias protegidas e recuperação de chaves

**Decisões aprovadas em 30/12/2026 para adoção gradual · Base documental `0850efb`**

O proprietário aprovou 30 decisões para proteger os backups da N&L. O [terceiro ensaio](ambiente-local-recuperacao.md#terceiro-ensaio-com-cópia-externa) recuperou dados fictícios e anexos a partir dos pacotes do Google Drive. Em 31/12/2026, o [quarto ensaio](ambiente-local-recuperacao.md#quarto-ensaio-de-restauração) recuperou a fundação em outra instância usando duas cópias locais cifradas, uma do banco e outra dos papéis sem senhas. O proprietário desbloqueou a identidade protegida no pendrive. Os tamanhos e resumos SHA-256 foram conferidos antes e depois da abertura. Os pacotes da fundação ficaram locais. A rotina de produção ainda precisa ser implantada e medida.

## BKP — Cópias e continuidade

| ID | Decisão aprovada | Situação em 30/12/2026 |
| --- | --- | --- |
| BKP-01 | Adotar 3-2-1-1-0. Manter três exemplares incluindo o original, dois tipos de armazenamento, uma cópia externa, uma desconectada ou protegida contra alterações e nenhum erro de verificação pendente. | Parcial. O pendrive guarda a chave. Ainda falta uma cópia dos próprios dados desconectada ou protegida contra alterações. |
| BKP-02 | Usar o segundo SSD para recuperação local. | Usado nos ensaios. Os dois SSDs ficam no mesmo computador. |
| BKP-03 | Usar inicialmente o Google Drive, após confirmar conta e espaço. | Três pacotes de desenvolvimento enviados e recuperados. |
| BKP-04 | Criptografar antes do envio e verificar a criptografia dos discos locais. | Pacotes cifrados. A verificação local encontrou os dois SSDs com BitLocker desativado. |
| BKP-05 | Manter as chaves de recuperação separadas dos backups, sob responsabilidade do proprietário, com contingência para sua indisponibilidade. | Duas cópias da identidade testadas. Falta confirmar a contingência humana e física. |
| BKP-06 | Separar banco, arquivos e informações necessárias à reconstrução das permissões. | Recuperação validada com três pacotes fictícios. |
| BKP-07 | Adotar a frequência abaixo e a retenção inicial de 30 dias desde cada cópia. | A rotação e o descarte ainda precisam de validação. |
| BKP-08 | Adotar metas de perda tolerável e prazo de recuperação por ambiente. | Metas aprovadas, sem comprovação de ponta a ponta. |
| BKP-09 | Exigir autenticação multifator, restringir acessos e registrar operações e falhas. | Verificação em duas etapas confirmada pelo proprietário. Apenas o proprietário tinha acesso na conferência. Há registros dos ensaios. A rotina contínua está pendente. |
| BKP-10 | Recuperar em nova instância isolada usando exclusivamente os pacotes externos e a chave do pendrive. | Terceiro ensaio aprovado para os dados fictícios. |

### Frequência e metas

| Regra | Desenvolvimento | Produção futura |
| --- | --- | --- |
| Cópia por evento | Antes de cada migração e após alteração estrutural relevante | Mesma regra |
| Cópia diária | Quando houver alterações | Automática |
| Cópia externa | A cada backup relevante | Diária |
| Cópia de dados desconectada | Quando houver mídia disponível | Semanal |
| Ensaio de restauração | A cada etapa estrutural | Mensal |
| Retenção inicial | 30 dias | 30 dias, sujeita a revisão antes do uso real |
| RPO — perda máxima tolerável de dados | 24 horas | 4 horas |
| RTO — prazo máximo de recuperação | 24 horas | 8 horas |

Uma cópia diária isolada pode deixar quase 24 horas de alterações sem cobertura. Para atingir o RPO de 4 horas em produção, validar pontos de recuperação mais frequentes para o banco e os arquivos, inclusive em caso de perda da origem. Medir o RTO desde a indisponibilidade até a reabertura segura, incluindo acesso às chaves, transferência, restauração e conferências. Rever a [retenção e o descarte](arquitetura-auditoria.md#tabela-de-temporalidade) antes de usar dados reais.

## CRIP — Criptografia dos pacotes

| ID | Decisão aprovada | Situação em 30/12/2026 |
| --- | --- | --- |
| CRIP-01 | Usar o age como ferramenta principal. | age 1.4.0 utilizado nos dois testes de criptografia e recuperação. |
| CRIP-02 | Usar a distribuição oficial para Windows 64 bits e conferir procedência e integridade. | SHA-256 conferido com a publicação e o catálogo WinGet. Assinatura do publicador e oito arquivos instalados verificados. A prova completa de transparência Sigsum não foi verificada. |
| CRIP-03 | Usar um par de chaves exclusivo dos backups da N&L. | Par exclusivo de desenvolvimento validado. |
| CRIP-04 | Proteger a identidade privada por frase-senha forte e manter duas cópias de recuperação independentes. | Cópias protegidas no SSD e no pendrive, testadas individualmente. |
| CRIP-05 | Manter a identidade privada fora do Git, do Supabase e da área de backups na nuvem. | Apenas os três pacotes de dados cifrados foram enviados. |
| CRIP-06 | Cifrar separadamente banco, anexos e informações auxiliares de recuperação. | Pacotes separados por finalidade. |
| CRIP-07 | Conferir a integridade antes da cifragem, após a transferência e depois da abertura, usando referências confiáveis. | SHA-256, comparação dos conteúdos e conferência dos anexos com o banco aprovadas. |
| CRIP-08 | Interromper automaticamente a operação se a integridade ou a descriptografia falhar. | Verificações aplicadas nos ensaios. A primeira abertura interrompida no terceiro ensaio não chegou à extração. |
| CRIP-09 | Ensaiar cifragem e abertura localmente antes de enviar ao Drive. | [Ensaio local](ambiente-local-recuperacao.md#criptografia-local-e-cópia-externa) aprovado com a identidade do SSD. |
| CRIP-10 | Avaliar Restic e Rclone para automação, retenção e recuperação em produção. | Avaliação futura, sem adoção nesta etapa. |

## CHV — Gestão das chaves

O age chama a chave privada de identidade. A cifragem usa a chave pública. Para recuperar um pacote, o responsável desbloqueia a identidade no age. A perda das duas cópias da identidade ou da única forma de desbloqueá-las pode impedir a recuperação.

| ID | Decisão aprovada | Situação em 30/12/2026 |
| --- | --- | --- |
| CHV-01 | Usar o padrão híbrido nativo do age 1.4.0, ML-KEM-768 e X25519. | Utilizado em desenvolvimento. |
| CHV-02 | Separar os pares de desenvolvimento e produção. | Somente o par de desenvolvimento foi criado. |
| CHV-03 | Usar apenas a chave pública para cifrar na rotina automatizada. | Cifragem pública testada. Conferir a identificação do destinatário antes de automatizar. |
| CHV-04 | Proteger a identidade privada com frase-senha exclusiva e evitar gravá-la em aberto ao criar o par. | Proteção aplicada antes da gravação. O proprietário digitou a frase diretamente no age. |
| CHV-05 | Guardar duas cópias cifradas independentes e manter uma fora do computador, desconectada entre os usos. | SSD e pendrive validados. A guarda física entre os testes cabe ao proprietário. |
| CHV-06 | Separar a frase-senha e sua contingência das duas cópias da identidade privada. | Confirmar a contingência diretamente com o proprietário, sem recolher o segredo. |
| CHV-07 | Excluir chaves privadas e senhas do GitHub, Supabase, código, logs, conversas e Drive de backups. | Manter essa restrição também em relatórios, capturas e automações. |
| CHV-08 | Atribuir a guarda principal ao proprietário e definir como recuperar o acesso em sua ausência. | Responsável principal definido. Falta formalizar e testar a substituição. |
| CHV-09 | Registrar identificação, datas, versões e testes em controle restrito. Revisar anualmente e substituir a chave diante de suspeita de comprometimento. | Registro local separado do Git. Próxima revisão até 30/12/2027. |
| CHV-10 | Testar cada cópia da identidade individualmente antes da adoção e repetir trimestralmente. | Ambas abriram amostras independentes. Próximo teste até 30/03/2027. |

### Recuperação e troca

1. Confirmar ambiente, destinatário, data e origem dos pacotes. Comparar os resumos com uma referência confiável mantida separadamente. Interromper em caso de divergência.
2. Desbloquear a identidade localmente, conferir o manifesto e extrair somente os itens previstos em área restrita. Manter a origem intacta. Verificar papéis, propriedade e privilégios no destino isolado antes de restaurar os objetos.
3. Antes de confirmar a carga, comparar as permissões efetivas com a referência de origem. No [quarto ensaio](ambiente-local-recuperacao.md#correção-das-permissões-da-função-de-rls), os arquivos passaram na verificação de integridade, mas a recriação de `public.rls_auto_enable()` concedeu execução a três papéis. Conferir também os privilégios padrão por criador e as concessões diretas. Reverter diante de divergência e validar a correção em ambiente isolado. Os pacotes originais continuam exigindo esse controle em restaurações equivalentes.
4. Conferir dados, vínculos, anexos, políticas e acessos permitidos e negados. Repetir os testes após reinício. Registrar resultados e falhas sem segredos. Para reabertura futura, seguir o [plano de recuperação](plano-migracoes.md#aplicação-recuperação-e-evolução).
5. Ao substituir um par, interromper novos usos da chave comprometida, testar a nova e preservar sob acesso restrito as identidades antigas enquanto houver cópias que dependam delas. Rever a exposição dos arquivos anteriores.

As datas são prazos de revisão. O registro das decisões não cria agendamentos nem autoriza alterações no ambiente hospedado. Ver as [pendências de F19 e TEC-09](ambiente-local-recuperacao.md#pendências-para-a-recuperação).
