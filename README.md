# Girofy (girofybr.com)

Site estático em `out6/`, publicado como Cloudflare Worker `girofybr` (static assets) via `wrangler.jsonc`.

## Atualizar o site
1. Gere a nova versão do site (pasta `out6`) e substitua `out6/` inteiro:
   ```bash
   rm -rf out6 && cp -a /caminho/da/nova/out6 out6
   ```
   Se vier um zip só com o site pronto: `rm -rf out6 && mkdir out6 && unzip novo.zip -d out6`.
2. `git add -A && git commit -m "Atualiza site" && git push origin main`.
3. O Cloudflare detecta o push na `main` e publica sozinho.

## Teste local
```bash
npx wrangler dev
```

## Conectar ao Cloudflare (uma vez)
Cloudflare > Workers & Pages > `girofybr` > Settings > Builds > Connect > GitHub > repositório `girofy/site`, branch `main`.
- Build command: (vazio)
- Deploy command: `npx wrangler deploy`
- Root directory: `/`
