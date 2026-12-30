# Arquitetura de auditoria e retenção — fase 2.1, revisada em 29/12/2026

**Decisões confirmadas em 29/12/2026.** Preservar autoria, original, correções, fechamentos e valores históricos. O encarregado corrige próprios registros e aprova solicitações dos operadores, registra despesas e fecha diretamente no escopo. Não exigir aprovação superior na rotina. A estrutura de captura, a governança de privilégios, a política de estornos financeiros e os prazos internos abaixo são propostas. A implementação depende de validação técnica e jurídica. Ver também [acesso](arquitetura-acesso.md) e [permissões](matriz-permissoes.md).

**Decisão 09 da fase 2.3.4.** Se falhar a gravação obrigatória da evidência, cancelar a alteração e impedir a liberação de consultas críticas ou exportações. Registrar antes e depois das permissões, consultas financeiras sensíveis e autor, finalidade e alcance de cada exportação. Registrar negativas em canal independente da transação recusada. Preservar o original em cada correção por nova versão. Nenhum perfil pode excluir o histórico arbitrariamente. A escolha do mecanismo de captura e os prazos definitivos de retenção continuam em aberto.

## Poderes e controle do Administrador Geral

**Separação técnica aprovada em TEC-02 e TEC-03.** A [primeira migração](primeira-migracao.md) reserva a propriedade de `auditoria` a `nl_audit_owner`. O papel `nl_audit_writer` começa sem acesso. A permissão mínima para acrescentar eventos dependerá da futura criação da trilha. O papel geral `nl_executor` ficará sem acesso ao esquema. A consulta pelo Administrador Geral exigirá uma operação autorizada e auditada na aplicação.

**Aprovado.** O perfil `super_admin` pode consultar integralmente os registros de auditoria da empresa e exportar dados. Nenhum perfil da aplicação pode editar a trilha, suprimir eventos, desativar a captura ou provocar descarte arbitrário. O cargo profissional não participa dessa autorização. Correções de negócio geram novas versões. Uma inexatidão na trilha recebe evento complementar referenciando o anterior.

**Controles propostos.** Registrar o provisionamento inicial e seu encerramento, concessões, recusas, revogações, mudanças de perfil e permissões efetivas, tentativas de remover o último titular, sucessões, recuperação, configurações, troca de modo e reautenticação. Registrar também as consultas e exportações do próprio Administrador Geral. Referenciar a autorização independente por identificador interno, sem copiar os documentos de identidade.

Para cada alteração de acesso, vincular à decisão o autor autenticado, destinatário, solicitante e revisor quando aplicável, perfil e escopo anteriores e novos, motivo, política, data, resultado da reautenticação e efeito na revogação das sessões. Confirmar mudança e evidência local juntas. Se o Auth falhar depois, manter a restrição local e registrar falha, nova tentativa e reconciliação. Capturar recusas em canal independente, inclusive quando a transação não se confirmar.

Notificar um responsável independente sobre novas atribuições privilegiadas, alterações da própria auditoria na infraestrutura, perda de cobertura e incidentes de continuidade. Reservar o descarte previsto na política de retenção a processo técnico segregado e revisado. A tela de configurações gerais não altera essa proteção. A consulta integral abrange os eventos conservados e não justifica coletar segredos ou dados pessoais desnecessários.

## Quem fez o quê

Preservar separadamente o funcionário que executou a operação, o usuário autenticado que registrou o fato e cada pessoa que solicitou, propôs ou aprovou uma correção. O banco deriva o autor da identidade verificada. Validar o executor interno contra a máquina, a obra e o instante do fato. Para locação operada por terceiros, separar contratante/executor externo ou origem documental da leitura; não criar usuário ou funcionário fictício. Registrar o instante real da leitura quando conhecido, a data/período e a precisão informados e a data de envio; ausência não equivale a zero nem permite inventar instante. Uma conta técnica tem identidade própria e deve referenciar a solicitação humana de origem quando houver.

Exemplo fictício. O1 encerrou o serviço de M1 às 08h e enviou leitura de 1.208 h às 10h. O1 solicitou revisão; E1 confirmou 1.207 h com motivo às 14h no próprio escopo. O valor vigente passa a 1.207 h. Se E1 tivesse registrado a leitura original, poderia retificá-la diretamente, sem outro aprovador. O valor original, os horários, o vínculo e os responsáveis permanecem recuperáveis no histórico restrito. A troca de modo ou inativação de E1 não transfere autoria.

A revisão deve apontar para a versão anterior e para o fato original. A decisão autorizada (aprovação da solicitação ou retificação direta pelo encarregado) produz nova versão efetiva, sem alterar o original. Guardar solicitações rejeitadas. Se o fato fundamentou fechamento, preservar primeiro fechamento, versão dos termos e faturamento, registrando ajuste operacional vinculado e eventual ajuste financeiro calculado no servidor, sem dados monetários na resposta do encarregado. Para despesas, manter lançamento e retificações; para finanças, propor estorno compensatório vinculado e novo lançamento quando necessário, com política de revisão financeira a validar, distinta da rotina operacional. Separar esses fatos da telemetria de acesso para que a expiração de logs não apague o histórico de negócio.

## Eventos e fontes

| Família | Quando capturar | Evidência mínima |
| --- | --- | --- |
| Autenticação | Convite, login aceito ou recusado, MFA, troca de senha, recuperação, renovação relevante e saída | Tipo, resultado, referência pseudonimizada da sessão e origem |
| Administração | Mudança de perfil, exceção, vínculo, modo, inativação e revogação | Solicitante, aprovador, alvo, vigência, justificativa e versão anterior e nova |
| Operação e finanças | Inclusão, alteração de cadastro, correção direta, decisão de solicitação, fechamento, ajuste, reajuste contratual, despesa, baixa, recebimento e estorno | Autor, executor/origem quando aplicável, registro, versão, instante do fato, referência da diferença e motivo |
| Consulta relevante | Finanças, dados pessoais, auditoria, histórico restrito, download, exportação e relatório em lote | Domínio, finalidade, escopo, filtros normalizados permitidos, contagem e resultado |
| Negativa | Identidade inválida, MFA insuficiente, ação, campo ou escopo proibido, versão vencida | Ação solicitada, ator se conhecido, código interno do motivo e canal |
| Integridade | Falha de captura, lacuna, restauração, expurgo e suspensão de descarte | Responsável, intervalo, lote, contagem e evidência de verificação |

Identificar cada evento por ID único e data de servidor em UTC. Incluir origem, correlação da requisição, ação, resultado, regra aplicada e referência interna do alvo. Referenciar versões protegidas para reconstituir diferenças. Nunca copiar indiscriminadamente o antes e o depois em logs. Não gravar senhas, tokens, códigos MFA, cookies, URLs de recuperação, imagens ou corpos completos de requisições. IP e dados do dispositivo somente mediante necessidade documentada, com minimização e prazo próprio.

## Regras particulares de histórico e consulta

- Proteger versão inicial e versões vigentes de leitura, ocorrência, combustível, manutenção, despesa e termos de contrato. Diferenciar retificação de solicitação, correção direta e decisão. `aprovador` só existe se houver aprovação; nunca inventar autorização superior.
- Vincular fechamento às leituras e versões efetivamente utilizadas, período e autor. Ajuste posterior referencia o fechamento original e versão corrigida. Registrar separadamente faturamento calculado no servidor, título, parcelas e baixas/estornos; guardar referência de origem para impedir recontagem. Não substituir valor faturado histórico após reajuste.
- Documentos, fotos e comprovantes privados têm metadados, origem, classificação e trilha de acesso. O encarregado pode abrir o comprovante próprio autorizado, sem revelar preços contratuais, pagamentos gerais ou dados do financeiro. O proprietário lê projeções executivas, não recebe automaticamente a trilha de segurança. Registrar consultas financeiras sensíveis conforme a política.
- Futuro offline deverá preservar identificador único de envio, instante declarado, recepção e decisão; sincronização revalidará escopo e duplicidade. Não há armazenamento offline nesta etapa.

## Captura confiável e proteção

1. **Identidade.** Usar os [logs do Supabase Auth](https://supabase.com/docs/guides/auth/audit-logs) para os eventos disponíveis e correlacionar com os eventos administrativos da aplicação. Homologar cobertura, exportação, latência e retenção do plano. Registrar falhas ausentes na camada de entrada. Não presumir que o provedor audita operações de negócio.
2. **Escrita.** Associar o fato e seu evento de auditoria em uma transação no PostgreSQL. Derivar campos protegidos no banco. Se a trilha obrigatória falhar, reverter o fato. Publicar cópia posterior por fila transacional com deduplicação, repetição e alerta de atraso. Distinguir tentativa de sucesso confirmado.
3. **Leitura.** Restringir consultas sensíveis a interfaces auditadas que respeitem RLS e bloqueiem leitura direta equivalente. Registrar tentativa antes da liberação e resultado com contagem após a consulta. Sem captura durável, impedir exportação ou acesso crítico. Distinguir emissão de link de download efetivo. Não presumir que gatilhos de escrita observem consultas.
4. **Recusas.** Capturar na entrada ou em coletor independente da transação recusada. Uma reversão pode apagar um registro gravado dentro dela. RLS pode apenas ocultar linhas. Resultado vazio isolado não prova tentativa indevida. Correlacionar decisão explícita do servidor e logs da API e banco, sem revelar a existência do alvo. Medir lacunas de chamadas diretas no piloto. Se faltar cobertura obrigatória, fechar esse caminho e mediar pelo servidor.
5. **Proteção.** Separar trilha em esquema privado com escritor restrito a acréscimo e leitura integral auditada para o Administrador Geral. Limitar leitores delegados por escopo e prazo. Proibir alteração por qualquer perfil da aplicação. Auditar consulta e exportação da própria trilha. Acesso excepcional de infraestrutura exige motivo, prazo e revisão independente. Cópias cifradas em destino separado, protegido contra alterações durante a retenção, reduzem o risco de adulteração por administradores do banco.
6. **Supervisão.** Propor alertas imediatos para mudança privilegiada, perda da trilha e exportação incomum. Agrupar recusas repetidas sem expor dados pessoais. Designar responsável e suplente, reconciliar contagens e lacunas diariamente e testar restauração e integridade trimestralmente. Testar indisponibilidade do coletor e limitar filas locais. Nenhuma falha de auditoria pode transformar uma recusa em autorização.

## LGPD e ciclo de vida

O operador de máquina e o encarregado de obra são funções operacionais. Não determinam quem atua como operador de tratamento ou encarregado pelo tratamento de dados pessoais na LGPD. Identificar controlador, prestadores e responsável por privacidade antes da produção.

Manter inventário das operações de tratamento separado dos logs. Por finalidade, registrar categoria de dados, necessidade, hipótese legal aplicável, responsáveis, destinatários, local de processamento e prazo. Validar obrigações legais, execução contratual e demais fundamentos caso a caso. Avaliar legítimo interesse somente quando cabível e documentar necessidade, balanceamento e salvaguardas. Avaliar separadamente dados sensíveis, contratos com fornecedores e eventual transferência internacional. Informar funcionários sobre o uso da trilha e limitar a investigação ao objetivo informado.

### Tabela de temporalidade

| Categoria | Marco e prazo | Destino |
| --- | --- | --- |
| Autenticação, sessões e recusas | Proposta de 90 dias desde o evento para investigação | Eliminar identificadores e manter somente estatística efetivamente anônima se necessária |
| Leituras sensíveis e exportações | Proposta de 180 dias desde o acesso para apuração | Expurgar após revisão de incidentes e obrigações |
| Perfis, vínculos, aprovações e histórico de negócio | Desde encerramento do vínculo, contrato ou exercício, conforme o fato | Fixar prazo por classe com jurídico e contabilidade antes do uso real. Manter referências mínimas de autoria enquanto necessárias |
| Registro formal de incidente com dados pessoais | Para o controlador, mínimo de cinco anos desde o registro, mesmo sem comunicação, observadas obrigações adicionais aplicáveis | Guardar registro e evidências necessárias em área restrita. Reavaliar no vencimento |
| Cópias de segurança (banco e arquivos) | Retenção inicial de 30 dias desde a cópia, aprovada para adoção gradual em 30/12/2026 | Manter cópias separadas, verificar integridade e testar restauração. Validar a expiração e reaplicar exclusões e bloqueios antes de reabrir |

Os prazos de 90 e 180 dias continuam em análise. O prazo de 30 dias vale para as [cópias de segurança conforme BKP-07](copias-protegidas.md#frequência-e-metas). A expiração automática ainda não foi validada. Rever obrigações específicas e condições do provedor antes de usar dados reais. A regra de cinco anos refere-se ao registro de incidentes com dados pessoais, sem estendê-la automaticamente aos demais logs. Ver [Resolução CD/ANPD nº 15/2024, art. 10](https://bibliotecadigital.mj.gov.br/bitstream/1/12879/2/RES_ANPD_2024_15.html). Separar investigação de incidente da avaliação de risco e de eventual comunicação à ANPD e aos titulares.

Ao terminar a finalidade, eliminar ou anonimizar conforme aplicável, conservando dados identificáveis somente com fundamento documentado. Pseudônimos reversíveis continuam sujeitos a proteção. Em litígio ou investigação, delimitar os registros sob preservação, motivo, responsável e revisão periódica. Após liberação, retomar o calendário. Um processo segregado deve registrar lote e contagem do descarte, incluindo réplicas e prestadores, sem perpetuar dados descartados.

Criar canal para direitos dos titulares com verificação de identidade e análise individual de acesso, correção e eliminação. Proteger terceiros nas respostas. Retificar fatos por versão e avaliar restrição ou descarte de identificadores desnecessários. A preservação de autoria não justifica retenção indiscriminada de dados pessoais. Consultar com o jurídico a [LGPD, arts. 6º, 7º, 11, 15 a 18, 33, 37 e 46 a 49](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).
