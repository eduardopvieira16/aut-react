# Contrato da API de autenticação

A aplicação usa `credentials: "include"` e não lê tokens pelo JavaScript. O backend é responsável por criar, validar, renovar e revogar a sessão.

## `GET /api/auth/csrf`

Inicializa a proteção CSRF antes das operações de autenticação.

```json
{
  "csrfToken": "opaque-random-token"
}
```

O token é mantido apenas em memória e enviado pelo header `X-CSRF-Token` em requisições que alteram estado.

## `GET /api/auth/session`

Retorna a sessão autenticada atual.

### `200 OK`

```json
{
  "user": {
    "id": "usr_123",
    "email": "eduardo@example.com",
    "displayName": "Eduardo",
    "roles": ["user"]
  }
}
```

### `401 Unauthorized`

Indica ausência ou expiração da sessão.

## `POST /api/auth/session`

Headers:

```http
Content-Type: application/json
X-CSRF-Token: opaque-random-token
```

Body:

```json
{
  "email": "eduardo@example.com",
  "password": "senha-enviada-somente-nesta-requisicao"
}
```

Resposta `200 OK`: mesmo payload de `GET /auth/session` e emissão do cookie de sessão.

Erros esperados:

- `401`: credenciais inválidas;
- `403`: CSRF inválido;
- `429`: limite de tentativas excedido;
- `5xx`: falha interna sem exposição de detalhes sensíveis.

## `DELETE /api/auth/session`

Revoga a sessão atual e expira o cookie.

Headers:

```http
X-CSRF-Token: opaque-random-token
```

Resposta recomendada: `204 No Content`.

## Requisitos server-side

- senha armazenada exclusivamente com hash adaptativo adequado, como Argon2id;
- autorização aplicada em todos os endpoints protegidos;
- rotação e revogação da sessão;
- proteção contra brute force e credential stuffing;
- validação de `Origin`/Fetch Metadata e CSRF;
- CORS com allowlist exata quando API e SPA não forem same-origin;
- logs sem senha, cookie, token CSRF ou dados pessoais desnecessários;
- TLS obrigatório.
