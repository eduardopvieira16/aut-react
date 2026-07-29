# Auth React

Aplicação React + TypeScript para demonstração de autenticação, rotas protegidas, validação de formulário e integração com API de sessão baseada em cookie `HttpOnly`.

O projeto é executado integralmente em containers. Não é necessário instalar Node.js, npm ou Nginx no host.

## Pré-requisitos

- Docker Engine ou Docker Desktop;
- Docker Compose v2 (`docker compose`).

## Desenvolvimento com hot reload

O modo padrão usa o adapter mock e publica a aplicação em `http://localhost:3000`.

```bash
docker compose up --build
```

Execução em segundo plano:

```bash
docker compose up --build -d
```

Logs:

```bash
docker compose logs -f auth-react
```

Encerramento:

```bash
docker compose down
```

O código-fonte é montado no container e o diretório `node_modules` permanece em volume Docker isolado. Nenhuma dependência é instalada no host.

## Produção com Nginx

O build multi-stage executa typecheck, testes, build React e copia apenas os artefatos estáticos para a imagem final do Nginx.

```bash
APP_PORT=8080 \
AUTH_MODE=api \
API_BASE_URL=https://api.exemplo.com/api \
docker compose -f compose.production.yaml up --build -d
```

A aplicação fica disponível em `http://localhost:8080` quando `APP_PORT=8080`.

O container de produção:

- não contém Node.js nem dependências de desenvolvimento;
- executa Nginx na porta não privilegiada `8080`;
- usa filesystem somente leitura e `/tmp` em `tmpfs`;
- remove capabilities Linux desnecessárias;
- habilita `no-new-privileges`;
- possui healthcheck em `/healthz`;
- aplica fallback SPA para React Router;
- aplica cache imutável aos assets versionados;
- injeta configuração não sensível em runtime.

## Configuração Docker

Copie o modelo apenas quando quiser persistir valores locais:

```bash
cp .env.docker.example .env
```

Variáveis:

| Variável | Desenvolvimento | Produção | Finalidade |
|---|---:|---:|---|
| `APP_PORT` | `3000` | `8080` | Porta publicada no host |
| `AUTH_MODE` | `mock` ou `api` | somente `api` | Adapter de autenticação |
| `API_BASE_URL` | `/api` | `/api` | Base URL da API |
| `ENABLE_DEVTOOLS_DETERRENT` | `false` | `false` | Barreira client-side dissuasória |

`AUTH_MODE=mock` é rejeitado pelo bundle de produção.

## Validação sem ferramentas locais

Executar typecheck, testes e build usando o target de qualidade:

```bash
docker build --target quality -t auth-react:quality .
docker run --rm auth-react:quality
```

Construir somente a imagem final:

```bash
docker build --target production -t auth-react:latest .
```

Executar a imagem diretamente:

```bash
docker run --rm \
  --read-only \
  --tmpfs /tmp:size=16m,mode=1777 \
  --security-opt no-new-privileges:true \
  --cap-drop ALL \
  --cap-add CHOWN \
  --cap-add KILL \
  --cap-add SETGID \
  --cap-add SETUID \
  -e AUTH_MODE=api \
  -e API_BASE_URL=https://api.exemplo.com/api \
  -p 8080:8080 \
  auth-react:latest
```

## Autenticação

### Desenvolvimento

O modo mock:

- aceita qualquer e-mail válido e senha com pelo menos 8 caracteres;
- não contém usuários ou senhas no bundle;
- persiste somente dados públicos do usuário em `sessionStorage`;
- existe apenas para desenvolvimento.

Para integrar um backend durante o desenvolvimento:

```bash
AUTH_MODE=api \
API_BASE_URL=http://localhost:8081/api \
docker compose up --build
```

Quando a API estiver no host, considere a resolução de `localhost` a partir do navegador: as chamadas são realizadas pelo browser, não pelo container do frontend.

### Produção

A API deve cumprir o contrato em [`docs/AUTH_API_CONTRACT.md`](docs/AUTH_API_CONTRACT.md) e emitir sessão em cookie com:

- `HttpOnly`;
- `Secure`;
- `SameSite=Lax` ou `Strict`;
- `Path=/`;
- preferência pelo prefixo `__Host-`.

As variáveis expostas ao React não devem conter segredos. O arquivo `runtime-config.js` é público e serve apenas para parâmetros não sensíveis.

## Estrutura preservada

```text
.
├── docker/
│   ├── 40-runtime-config.sh
│   ├── default.conf
│   ├── nginx.conf
│   └── security-headers.conf
├── docs/
├── public/
├── src/
│   ├── config/
│   ├── context/
│   ├── pages/
│   ├── routes/
│   ├── security/
│   ├── services/
│   ├── styles/
│   ├── types/
│   └── validation/
├── compose.production.yaml
├── compose.yaml
└── Dockerfile
```

## Documentação

- [`docs/DOCKER.md`](docs/DOCKER.md): arquitetura dos containers, execução e operação.
- [`docs/CODE_REVIEW.md`](docs/CODE_REVIEW.md): relatório pelos cinco pilares.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): componentes e fluxo de autenticação.
- [`docs/AUTH_API_CONTRACT.md`](docs/AUTH_API_CONTRACT.md): contrato esperado do backend.
- [`docs/SECURITY.md`](docs/SECURITY.md): premissas, controles e limitações.
- [`docs/TOOLING.md`](docs/TOOLING.md): dívida técnica do Create React App.
- [`docs/VALIDATION.md`](docs/VALIDATION.md): verificações executadas e limitações do ambiente.

## Observação sobre dependências

O pacote original não contém `package-lock.json`. O Dockerfile usa `npm install` enquanto o lockfile não existir e muda automaticamente para `npm ci` quando ele for adicionado. Para builds totalmente reproduzíveis, gere e versione o lockfile usando o próprio container em um ambiente com acesso ao registry npm.
