# Arquitetura

A organização original foi preservada. O fluxo de autenticação continua isolado da UI por um service adapter, enquanto a execução foi encapsulada em containers de desenvolvimento e produção.

```mermaid
flowchart LR
  UI[Pages / Routes] --> STATE[AuthStateContext]
  UI --> ACTIONS[AuthActionsContext]
  ACTIONS --> SERVICE[AuthService]
  SERVICE -->|development| MOCK[Mock adapter]
  SERVICE -->|production| API[Auth API]
  API --> COOKIE[Cookie HttpOnly]
  API --> CSRF[CSRF token em memória]

  COMPOSE[Docker Compose] --> DEV[Node.js Dev Server]
  DOCKER[Docker multi-stage] --> BUILD[Build React]
  BUILD --> NGINX[Nginx runtime]
  ENV[Runtime environment] --> CONFIG[runtime-config.js]
  CONFIG --> UI
```

## Responsabilidades

- `pages`: estado visual, formulário e feedback ao usuário;
- `validation`: regras de entrada do formulário;
- `routes`: navegação, bootstrap e guards client-side;
- `context`: estado de sessão e comandos de autenticação;
- `services`: comunicação com API, CSRF e tratamento de erros;
- `security`: barreiras client-side opcionais e explicitamente não confiáveis;
- `types`: contratos de domínio e configuração runtime do frontend;
- `config`: leitura centralizada de configuração de runtime e build;
- `docker`: configuração do Nginx e geração de runtime config;
- `compose.yaml`: desenvolvimento com hot reload;
- `compose.production.yaml`: runtime endurecido de produção.

## Fluxo de produção

1. Docker executa typecheck e testes.
2. React Scripts gera assets estáticos sem source maps.
3. Apenas o diretório `build` é copiado para a imagem final do Nginx.
4. No startup, o entrypoint valida as variáveis e gera `/tmp/runtime-config.js`.
5. O navegador carrega a configuração pública antes do bundle React.
6. O provider solicita `GET /auth/csrf` e mantém o token em memória.
7. O provider consulta `GET /auth/session` com `credentials: include`.
8. O login envia credenciais via TLS e `X-CSRF-Token`.
9. O backend emite cookie de sessão `HttpOnly`.
10. O frontend armazena apenas dados públicos do usuário em memória.
11. Todos os endpoints de negócio repetem autenticação e autorização no backend.

## Autorização por perfil

`RequireAuth` aceita `allowedRoles` para controlar a apresentação de rotas. Esse controle é apenas de UX. Roles recebidas pelo browser não substituem autorização server-side.

```tsx
<Route element={<RequireAuth allowedRoles={["admin"]} />}>
  <Route path="/admin" element={<Admin />} />
</Route>
```
