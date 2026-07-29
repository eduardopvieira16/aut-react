# Segurança

## Threat model resumido

O navegador é ambiente não confiável. Código, estado, requests e respostas disponíveis ao cliente podem ser inspecionados ou modificados. Por isso:

- o frontend controla navegação e apresentação, não autorização;
- nenhuma credencial, chave ou segredo pode ser embutido no bundle;
- toda autorização deve ser repetida no backend;
- a sessão de produção deve ficar em cookie `HttpOnly` e não em `localStorage`.

## Source maps

`.env.production` define `GENERATE_SOURCEMAP=false`. Isso reduz exposição acidental do código-fonte original, mas não torna o bundle secreto.

## Bloqueio de DevTools

`src/security/useDevToolsDeterrent.ts` implementa o requisito de bloquear F12, menu de contexto e atalhos conhecidos quando `REACT_APP_ENABLE_DEVTOOLS_DETERRENT=true`.

Esse recurso:

- é desativado por padrão;
- não impede inspeção por usuários determinados;
- não protege segredos;
- pode prejudicar acessibilidade, suporte e diagnóstico;
- não deve ser considerado controle de segurança.

## CSP e headers

`public/_headers` contém uma política inicial para hosts compatíveis com esse formato. Em outros ambientes, os mesmos headers devem ser configurados no CDN, ingress ou servidor web.

A política assume API same-origin (`connect-src 'self'`). Caso a API use outra origem, inclua apenas o host explícito necessário.

`styled-components` injeta estilos em runtime; por isso a política inicial contém `style-src 'unsafe-inline'`. Para ambientes de maior criticidade, avaliar SSR com nonce ou outra estratégia compatível.

## Modo mock

O modo mock é apenas um adapter de desenvolvimento. Ele aceita qualquer credencial sintaticamente válida e guarda somente identidade pública na `sessionStorage`. Não deve ser interpretado como autenticação real.

## Container e Nginx

O runtime de produção adiciona defesa em profundidade no nível de container e servidor HTTP:

- imagem multi-stage sem Node.js no estágio final;
- porta não privilegiada `8080`;
- filesystem somente leitura e diretório temporário em `tmpfs`;
- `no-new-privileges` e capabilities reduzidas;
- CSP, `nosniff`, proteção contra framing, políticas de referrer e permissions;
- source maps desabilitados no build;
- configuração runtime pública sem segredos;
- healthcheck dedicado em `/healthz`.

HSTS deve ser configurado no componente que termina TLS. O Nginx deste projeto serve HTTP interno e não gerencia certificados.
