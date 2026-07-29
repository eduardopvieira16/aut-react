# Changelog

## 1.1.0-docker

- adicionados Dockerfile multi-stage e targets de desenvolvimento, qualidade e produção;
- adicionado Docker Compose para desenvolvimento com hot reload e volume de dependências;
- adicionado Compose de produção com Nginx, healthcheck e hardening do container;
- adicionada configuração pública injetada em runtime por `runtime-config.js`;
- adicionados fallback SPA, cache de assets e headers de segurança no Nginx;
- adicionada documentação completa de execução e operação em `docs/DOCKER.md`;
- mantida a arquitetura React existente e eliminada a necessidade de Node.js/npm no host.

## 1.0.0-security-review

- removidas credenciais e senhas do bundle;
- adicionado adapter de API com cookie `HttpOnly` e proteção CSRF;
- mantido adapter mock exclusivamente para desenvolvimento local;
- adicionados estados de bootstrap, autenticação e logout;
- separados contextos de estado e ações;
- reestruturadas rotas protegidas com `Outlet` e preservação de origem;
- removidos arquivos JSX e roteador/provider duplicados;
- melhoradas validação, acessibilidade e mensagens de erro;
- adicionado bloqueio dissuasório de DevTools controlado por ambiente;
- adicionados headers de segurança, configuração de produção e documentação.
