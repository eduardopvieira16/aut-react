# Tooling

## Execução

O projeto é executado por Docker. Node.js, npm e Nginx não precisam estar instalados no host.

- desenvolvimento: `docker compose up --build`;
- validação: target `quality` do Dockerfile;
- produção: `compose.production.yaml` e target `production`;
- runtime final: Nginx, sem Node.js.

## Create React App

O projeto permanece em `react-scripts@5.0.1` para preservar a arquitetura e reduzir o escopo da alteração. Create React App está descontinuado e deve ser tratado como dívida técnica.

Migração recomendada em iniciativa separada:

1. Vite ou framework React suportado;
2. atualização de TypeScript e tipos;
3. substituição do Jest legado quando aplicável;
4. geração e versionamento de lockfile;
5. revisão de CSP após troca do pipeline de assets.

A migração não foi combinada com a containerização para evitar mudança simultânea de build system, arquitetura e runtime.
