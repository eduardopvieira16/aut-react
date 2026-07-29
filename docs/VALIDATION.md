# Validação realizada

## Verificações concluídas

- sintaxe POSIX do entrypoint com `sh -n`;
- parsing de `compose.yaml` e `compose.production.yaml`;
- parsing de `package.json` e `tsconfig.json`;
- compilação isolada da nova camada `src/config/env.ts` e da declaração de runtime config;
- geração de `runtime-config.js` com valores válidos;
- rejeição de `AUTH_MODE=mock` pelo entrypoint de produção;
- validação da sintaxe Nginx com `nginx -t` usando os mesmos arquivos de configuração;
- inspeção da estrutura final e dos arquivos incluídos no pacote.

## Limitações do ambiente de validação

O daemon Docker não está disponível neste ambiente, portanto não foi possível executar `docker build` ou `docker compose up`.

O registry npm também não estava acessível por DNS, impedindo a geração do `package-lock.json` e a execução do build React completo fora do Docker. O Dockerfile executará typecheck, testes e build no estágio de produção quando construído em um ambiente com acesso ao registry.
