# Code Review de segurança — Auth React

## Escopo

Revisão e refatoração do projeto original mantendo a organização principal (`context`, `pages`, `routes`, `styles` e `validation`).

## 1. Segurança de Tokens

### Problemas corrigidos

- remoção de `src/data/users.ts`, que continha usuários e senhas em texto puro;
- remoção da senha do modelo de usuário e do estado global;
- criação de `src/services/authService.ts` para separar autenticação da UI;
- produção configurada para sessão por cookie `HttpOnly` via API;
- requests autenticados usam `credentials: "include"`;
- token CSRF obtido por endpoint e mantido somente em memória;
- source maps desativados no build de produção.

### Decisão

O frontend não persiste JWT ou identificador de sessão em `localStorage`. O contrato recomendado usa cookie `HttpOnly`, `Secure` e `SameSite`, além de token CSRF em header.

### Arquivos

- `src/services/authService.ts`
- `src/services/authError.ts`
- `src/types/auth.ts`
- `.env.production`
- `docs/AUTH_API_CONTRACT.md`

## 2. Proteção de Client-Side

### Implementação

`src/security/useDevToolsDeterrent.ts` intercepta:

- `F12`;
- `Ctrl+Shift+I/J/C/K`;
- `Cmd+Option+I/J/C`;
- `Ctrl/Cmd+U`;
- menu de contexto.

A ativação ocorre por `REACT_APP_ENABLE_DEVTOOLS_DETERRENT=true`.

### Limitação

O mecanismo é apenas dissuasório. O usuário pode baixar assets, abrir DevTools antes da página, desabilitar JavaScript, usar proxy ou modificar o bundle. Nenhum segredo ou regra de autorização depende desse bloqueio.

## 3. Arquitetura de Rotas

### Problemas corrigidos

- remoção do segundo `BrowserRouter` e do segundo `AuthProvider` existentes em `AppRouter.tsx`;
- substituição do wrapper `element` por guards com `Outlet`;
- introdução do estado `loading` durante bootstrap da sessão;
- preservação segura da URL originalmente solicitada;
- prevenção de redirecionamento protocol-relative;
- rota de login exclusiva para usuários não autenticados;
- suporte opcional a `allowedRoles` no guard, usado apenas para UX — a autorização real permanece no backend.

### Arquivos

- `src/routes/AuthRoutes.tsx`
- `src/routes/RequireAuth.tsx`
- `src/routes/GuestRoute.tsx`
- `src/routes/navigation.ts`

## 4. Gerenciamento de Estado

### Problemas corrigidos

- separação entre `AuthStateContext` e `AuthActionsContext`;
- componentes que precisam apenas executar login/logout não recebem atualizações de estado desnecessárias;
- callbacks e valores dos providers são estáveis;
- bootstrap assíncrono da sessão com cancelamento via `AbortController`;
- senha permanece somente no estado local do formulário e é limpa após submit.

### Trade-off

Dois contextos aumentam ligeiramente a quantidade de código, mas limitam a propagação de renders e mantêm a solução sem dependência externa de state management.

## 5. UX e Validação

### Problemas corrigidos

- validação Yup retirada do contexto e mantida na camada do formulário;
- mensagens por campo;
- `aria-invalid`, `aria-describedby`, labels e `role="alert"`;
- `autocomplete="username"` e `autocomplete="current-password"`;
- bloqueio de submits concorrentes;
- mensagens específicas para credenciais inválidas, rate limit, CSRF e indisponibilidade;
- senha limpa após cada tentativa;
- feedback de carregamento no bootstrap, login e logout.

## Referências

- OWASP HTML5 Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html
- OWASP CSRF Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP HTTP Headers Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- React `useContext`: https://react.dev/reference/react/useContext
- React Router nested routes: https://reactrouter.com/start/declarative/routing
