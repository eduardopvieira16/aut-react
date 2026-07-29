# Execução com Docker

## Objetivo

Eliminar dependências de runtime e build no host. Docker é o único requisito local.

```mermaid
flowchart LR
  DEV[Docker Compose - development] --> NODE[Node.js 24 LTS]
  NODE --> CRA[React Scripts Dev Server]
  SRC[Bind mount do código] --> CRA
  VOL[Volume node_modules] --> CRA

  BUILD[Docker build - production] --> CHECK[Typecheck + Tests]
  CHECK --> STATIC[Build React]
  STATIC --> NGINX[Nginx estável]
  CONFIG[Variáveis de runtime] --> RUNTIME[runtime-config.js em tmpfs]
  RUNTIME --> NGINX
```

## Targets do Dockerfile

| Target | Conteúdo | Uso |
|---|---|---|
| `dependencies` | Node.js e dependências npm | Cache intermediário |
| `development` | Dev server, volume e hot reload | Desenvolvimento |
| `quality` | Typecheck, testes e build | CI ou validação local |
| `build` | Geração dos assets estáticos | Estágio intermediário |
| `production` | Nginx e assets compilados | Execução final |

## Desenvolvimento

```bash
docker compose up --build
```

O Compose monta:

- `.:/app`: código-fonte;
- `auth_react_node_modules:/app/node_modules`: dependências isoladas do host.

Polling está habilitado para tornar o hot reload previsível em Docker Desktop, WSL2 e VMs.

### Alteração de dependências

Depois de modificar `package.json`, reconstrua a imagem e recrie o volume para evitar dependências antigas:

```bash
docker compose down
docker volume rm auth-react-dev_auth_react_node_modules
docker compose up --build
```

O comando de remoção acima apaga apenas o volume de dependências npm deste projeto. Não remove código-fonte nem dados de negócio.

## Produção

```bash
docker compose -f compose.production.yaml up --build -d
```

### Runtime config

Create React App normalmente incorpora `REACT_APP_*` no momento do build. Para evitar reconstruir a imagem a cada ambiente, o container gera `/tmp/runtime-config.js` no startup e o frontend consulta esse objeto antes dos valores de build.

Variáveis aceitas no container final:

```text
AUTH_MODE=api
API_BASE_URL=/api
ENABLE_DEVTOOLS_DETERRENT=false
```

Essas variáveis são públicas. Nunca inclua tokens, senhas, client secrets ou chaves privadas.

### Segurança do runtime

O Compose de produção aplica:

- `read_only: true`;
- `/tmp` como `tmpfs`;
- `no-new-privileges`;
- remoção de todas as capabilities, readicionando apenas `CHOWN`, `KILL`, `SETUID` e `SETGID` para inicialização do Nginx;
- porta interna `8080`, sem `NET_BIND_SERVICE`;
- logs em stdout/stderr;
- `server_tokens off`;
- CSP e headers de defesa em profundidade.

TLS deve ser terminado por ingress, load balancer, API gateway ou reverse proxy externo. O componente que termina TLS deve adicionar HSTS.

### Healthcheck

```bash
curl http://localhost:8080/healthz
```

Resposta esperada:

```text
ok
```

O endpoint verifica a disponibilidade do Nginx. Ele não valida a saúde da API de autenticação, pois o frontend é um artefato estático desacoplado.

## Backend de autenticação

`API_BASE_URL=/api` pressupõe que a mesma origem encaminhe `/api` ao backend. O Nginx deste projeto não define upstream porque o endereço e a topologia do backend não foram fornecidos.

Alternativas:

1. ingress/API gateway encaminha `/` ao frontend e `/api` ao backend;
2. `API_BASE_URL` aponta para uma URL HTTPS externa com CORS e cookies corretamente configurados;
3. adicionar um upstream ao `docker/default.conf` quando o serviço backend fizer parte do mesmo Compose.

A opção 1 é preferível: mantém same-origin, simplifica cookies e reduz a superfície de CORS/CSRF.

## CI

Pipeline mínimo sem instalar Node.js no runner:

```bash
docker build --target quality -t auth-react:quality .
docker run --rm auth-react:quality
docker build --target production -t registry.example.com/auth-react:${GIT_SHA} .
docker push registry.example.com/auth-react:${GIT_SHA}
```

Em ambiente corporativo, complemente com:

- imagem pinada por digest;
- SBOM;
- assinatura da imagem;
- scan de vulnerabilidades;
- registry privado;
- política de imagens admitidas;
- execução como workload não privilegiado;
- limites de CPU e memória no orquestrador.

## Reprodutibilidade

O projeto recebido não contém `package-lock.json`. Até que ele seja gerado, o estágio `dependencies` usa `npm install`, o que permite variação em dependências transitivas.

Após gerar e versionar o lockfile, o Dockerfile detecta sua presença e usa `npm ci` automaticamente.
