# Contexto do projeto Girofy (girofybr.com)

Leia antes de qualquer alteração.

## O que é
- Site público: https://girofybr.com. Publicado no Cloudflare Worker `girofybr` (static assets).
- A pasta `out6/` é o site pronto e é a única coisa publicada. Não há etapa de build neste repositório.
- `wrangler.jsonc` aponta `assets.directory` para `./out6`. O nome do Worker (`girofybr`) precisa continuar igual ao do Worker existente.

## Como publicar
- Push/merge na `main` => o Cloudflare (Workers Builds, conectado a este repositório) faz o deploy.
- Para atualizar o site: substitua o conteúdo de `out6/` pela nova versão e faça o commit. Veja o `README.md`.

## Regras
- Não mexer em design sem pedido explícito.
- Fundo branco. Nada de 3D.
- Nunca inventar números, depoimentos, clientes, resultados, preço ou garantia.
- Português brasileiro, frases concretas. Não alterar copy sem aprovação.
- Não ativar campanhas, orçamentos ou conversões sem autorização específica.

## Páginas de cidade
- `data/cidades.json` + `node scripts/build-cidades.mjs` geram `out6/criacao-de-sites/<cidade>/`, o hub, as URLs do sitemap, as linhas do llms*.txt e o link no rodapé. Para criar mais cidades, adicione ao JSON e rode o script (idempotente). Publique em ondas e confira a indexação no Search Console antes da próxima.
- `data/duvidas-novas.json` + `node scripts/build-duvidas.mjs` geram páginas de /duvidas/.
- E-mail: contato@girofybr.com e ola@girofybr.com (Cloudflare Email Routing, encaminha para a caixa da Girofy; só recebe).
- Cada cidade precisa de um `fato` real e verificável. Sem números, clientes ou preços inventados.

## Observação
- O código-fonte do gerador (`build7.mjs`, `build6.mjs`, `build/src7`, `build/seo`) não está neste repositório. Só o resultado (`out6/`) foi versionado.
