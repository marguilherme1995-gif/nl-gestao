<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## N&L — Sistema Integrado de Gestão

Consulte [PROJECT.md](PROJECT.md) para entender o escopo, a arquitetura proposta e as fases. Preserve integralmente os dois blocos do Next.js acima. Antes de escrever código, leia o guia correspondente em `node_modules/next/dist/docs/`.

### Como trabalhar

- Explique em português brasileiro o que mudou, por quê, como validar e quais riscos permanecem. Considere que o proprietário está aprendendo programação.
- A etapa inicial é documental. Aguarde a aprovação do proprietário antes de implementar. Respeite o escopo aprovado em cada etapa.
- Não execute operações destrutivas sem autorização explícita. Não publique alterações, faça deploy ou envie commits ao GitHub sem autorização.
- Use apenas dados fictícios em protótipos. Nunca exponha credenciais ou informações confidenciais em arquivos versionados, respostas, logs, exemplos ou código enviado ao navegador.
- Atualize a documentação junto com as decisões, fluxos, regras de negócio e mudanças de esquema. Diferencie propostas de funcionalidades disponíveis.

### Engenharia

- Organize o código por domínio. Mantenha as rotas simples e as regras de negócio testáveis. Reutilize componentes e prefira os recursos já instalados. Justifique novas dependências.
- Use TypeScript estrito. Priorize desempenho, acessibilidade por teclado, contraste e responsividade em celulares e computadores. Siga a identidade industrial minimalista em laranja, grafite, branco e cinza.
- Valide dados e autorização no servidor em cada operação protegida. Ao integrar o banco, aplique também permissões no PostgreSQL e teste acessos permitidos e negados. Revise o cache de dados privados por usuário e escopo.
- Preserve o histórico operacional e financeiro. Registre autoria, data e motivo das correções. Prefira inativação, retificação ou estorno conforme o domínio. Mantenha migrações versionadas e revise o impacto nos dados existentes.
- Para mudanças de código, execute as verificações pertinentes, incluindo `npm run lint` e `npm run typecheck`. Este comando gera os tipos de rota antes da verificação do TypeScript. Informe o que foi testado, falhas e verificações pendentes. Nunca edite artefatos gerados em `.next/` ou `next-env.d.ts` manualmente.
