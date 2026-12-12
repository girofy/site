// Gerador das páginas de cidade. Uso: node scripts/build-cidades.mjs
// Lê data/cidades.json e o modelo out6/site-para/dentista/index.html (CSS, header, footer, tracking).
// Escreve out6/criacao-de-sites/<slug>/index.html + hub, e atualiza sitemap.xml e llms*.txt.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'out6');
const SITE = 'https://girofybr.com';
const cidades = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cidades.json'), 'utf8'));
const tpl = fs.readFileSync(path.join(OUT, 'site-para/dentista/index.html'), 'utf8');

const pick = (re, label) => { const m = tpl.match(re); if (!m) throw new Error('modelo sem ' + label); return m[0]; };
const STYLE = pick(/<style>[\s\S]*?<\/style>/, 'style');
const HEADER = pick(/<header>[\s\S]*?<\/header>/, 'header');
let FOOTER = pick(/<footer>[\s\S]*?<\/footer>/, 'footer');
const TRACK = tpl.slice(tpl.lastIndexOf('<script>'), tpl.lastIndexOf('</script>') + 9);
const FAVS = (tpl.match(/<link rel="icon"[^\n]*\n?/) || [''])[0].trim();
if (!FOOTER.includes('/criacao-de-sites/')) {
  FOOTER = FOOTER.replace('<a href="/ia-e-automacao/">IA e automação</a>', '<a href="/ia-e-automacao/">IA e automação</a><a href="/criacao-de-sites/">Site na sua cidade</a>');
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = t => 'https://wa.me/5574988126578?text=' + encodeURIComponent(t);
const RAMOS = [
  ['dentista', 'Dentista'], ['advogado', 'Advogado'], ['clinica-medica', 'Clínica médica'], ['estetica', 'Estética e beleza'],
  ['barbearia', 'Barbearia e salão'], ['restaurante', 'Restaurante e delivery'], ['academia', 'Academia e studio'], ['oficina-mecanica', 'Oficina mecânica'],
];
const REGIAO_TXT = {
  'Norte': 'Em uma região de grandes distâncias, o cliente costuma procurar primeiro no celular e só depois decide se vai até o endereço. Um site claro, que abre rápido, evita a viagem perdida.',
  'Nordeste': 'Muito do primeiro contato com uma empresa já acontece no celular, entre Instagram, Google e WhatsApp. O site é o lugar onde essas três coisas se encontram e o cliente confere antes de chamar.',
  'Vale do São Francisco': 'É a região de onde a Girofy atende: dá para conversar pessoalmente com o fundador, além do atendimento online que vale para o resto do país.',
  'Centro-Oeste': 'Em uma região que mistura serviços urbanos e negócios do interior, quem pesquisa quer saber rápido se a empresa atende o seu bairro ou a sua cidade. Isso precisa estar no site.',
  'Sudeste': 'Onde há muitas empresas do mesmo ramo, o cliente compara. Ganha quem responde melhor as dúvidas antes do contato: preço, prazo, como funciona.',
  'Sul': 'O cliente costuma pesquisar e comparar com calma antes de chamar. Um site com respostas claras e informações conferíveis pesa mais do que anúncio chamativo.',
};

const byUF = {};
cidades.forEach(c => (byUF[c.uf] ||= []).push(c));
function vizinhas(c) {
  const mesmaReg = cidades.filter(x => x.slug !== c.slug && x.regiao === c.regiao);
  const i = cidades.findIndex(x => x.slug === c.slug);
  const prox = mesmaReg.sort((a, b) => Math.abs(cidades.indexOf(a) - i) - Math.abs(cidades.indexOf(b) - i)).slice(0, 4);
  return prox;
}

function faq(c) {
  const presencial = c.local
    ? `Sim. A Girofy fica no Vale do São Francisco, então em ${c.nome} é possível marcar uma conversa pessoalmente, além do atendimento online. Para começar, o caminho mais rápido é o WhatsApp.`
    : `O atendimento é online, direto pelo WhatsApp e por chamada de vídeo quando precisa. Não é necessário estar no mesmo lugar: o trabalho é igual para quem está em ${c.nome} e para quem está em qualquer outra cidade do país.`;
  return [
    [`A Girofy atende empresas em ${c.nome}?`, `Sim. A Girofy é uma empresa online e atende todo o Brasil, incluindo ${c.nome} (${c.uf}). Você manda o @ do Instagram ou o nome da empresa pelo WhatsApp e a conversa começa por lá.`],
    [`Preciso encontrar o Júlio pessoalmente em ${c.nome}?`, presencial],
    [`Como funciona a prévia antes de pagar?`, `Para sites: você manda o @ do Instagram da sua empresa, eu monto uma prévia do site e você só paga se aprovar. Para sistemas e automações, o combinado é feito na conversa, caso a caso.`],
    [`Um site para minha empresa em ${c.nome} garante o primeiro lugar no Google?`, `Não, e quem promete isso está prometendo o que não controla. O que dá para fazer é montar um site que o Google consiga ler, com as respostas que o seu cliente procura e o nome da cidade nos lugares certos. A posição depende de concorrência, tempo e do que a empresa publica.`],
    [`Quanto custa um site para empresa em ${c.nome}?`, `O valor depende do que a empresa precisa e é combinado na conversa, depois que eu entendo o que você vende. Veja o que pesa no preço em Quanto custa um site para empresa no Brasil.`],
  ];
}

function jsonld(c, url, f) {
  const g = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', '@id': url + '#service', name: `Criação de sites em ${c.nome}`, serviceType: 'Criação de sites para empresas', provider: { '@id': SITE + '/#org' }, areaServed: { '@type': 'City', name: c.nome, containedInPlace: { '@type': 'AdministrativeArea', name: c.estado } }, url, description: `Criação de sites para empresas de ${c.nome} (${c.uf}), com prévia antes de pagar e atendimento pelo WhatsApp.` },
      { '@type': 'FAQPage', mainEntity: f.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Girofy', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Site na sua cidade', item: SITE + '/criacao-de-sites/' },
        { '@type': 'ListItem', position: 3, name: c.nome, item: url },
      ] },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(g)}</script>`;
}

const EXTRA_CSS = `<style>
.sim{background:#fff;border:1px solid #e3e1d8;border-radius:18px;padding:18px;margin:18px 0}
.sim .chips button{font:inherit;border:1px solid #cfd3e6;background:#fff;border-radius:999px;padding:7px 13px;margin:0 6px 8px 0;cursor:pointer;color:#111214}
.sim .chips button[aria-pressed=true]{background:#1F4EEB;color:#fff;border-color:#1F4EEB}
.serp{border:1px solid #e3e1d8;border-radius:14px;padding:14px 16px;background:#fbfbf9;margin-top:6px}
.serp .u{font-size:13px;color:#55575d}.serp .t{font-size:19px;color:#1a0dab;margin:2px 0 4px}.serp .d{font-size:14.5px;color:#3c4043}
.tag{display:inline-block;font-size:12px;color:#55575d;border:1px dashed #b9bcc6;border-radius:6px;padding:2px 8px;margin-top:10px}
.steps{counter-reset:s;list-style:none;padding:0;margin:14px 0}
.steps li{counter-increment:s;position:relative;padding:12px 14px 12px 54px;border:1px solid #e3e1d8;border-radius:14px;background:#fff;margin:0 0 10px}
.steps li:before{content:counter(s);position:absolute;left:14px;top:11px;width:28px;height:28px;border-radius:50%;background:#1F4EEB;color:#fff;display:grid;place-items:center;font-weight:700}
.cidades{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 18px}.cidades a{border:1px solid #cfd3e6;border-radius:999px;padding:7px 13px;background:#fff;text-decoration:none;color:#111214}
</style>`;

function pagina(c) {
  const url = `${SITE}/criacao-de-sites/${c.slug}/`;
  const title = `Criação de sites em ${c.nome} (${c.uf}): prévia antes de pagar`;
  const desc = `Criação de sites para empresas em ${c.nome} (${c.uf}). Você manda o @ do Instagram, eu monto a prévia e você só paga se aprovar. Atendimento pelo WhatsApp.`;
  const f = faq(c);
  const viz = vizinhas(c);
  const msg = `Oi, Júlio! Tenho uma empresa em ${c.nome} (${c.uf}) e quero ver a prévia de um site.`;
  const ramosJS = JSON.stringify(RAMOS.map(r => r[1].toLowerCase()));
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="pt-BR" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="author" content="Júlio César, Girofy"><meta name="application-name" content="Girofy"><meta name="msvalidate.01" content="22F1E6D57D2BE8ED7387DD7C22C81B91"><meta name="theme-color" content="#F7F6F2">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Girofy"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og/og-home.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}/assets/og/og-home.jpg">
${FAVS}
<link rel="preload" href="/assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
${jsonld(c, url, f)}
${STYLE}
${EXTRA_CSS}
</head>
<body>
${HEADER}
<main><div class="bc"><a href="/">Girofy</a> / <a href="/criacao-de-sites/">Site na sua cidade</a> / ${esc(c.nome)}</div>
<span class="kk">Criação de sites em ${esc(c.nome)}, ${c.uf}</span>
<h1>Criação de sites em ${esc(c.nome)}: veja a prévia antes de pagar</h1>
<div class="short"><b>Resposta curta.</b> A Girofy cria sites para empresas de ${esc(c.nome)} (${c.uf}) e de todo o Brasil. Você manda o @ do Instagram da sua empresa pelo WhatsApp, eu monto a prévia do site e você só paga se aprovar.</div>

<h2>Veja como a sua empresa pode aparecer no Google em ${esc(c.nome)}</h2>
<p>Escolha o seu ramo. O exemplo abaixo mostra como um resultado de busca com o nome da cidade pode ficar.</p>
<div class="sim" id="sim"><div class="chips" id="chips" role="group" aria-label="Ramo da empresa"></div>
<div class="serp"><div class="u">seudominio.com.br › ${esc(c.slug)}</div><div class="t" id="t"></div><div class="d" id="d"></div></div>
<span class="tag">Exemplo ilustrativo, não é uma empresa real.</span></div>
<script>(function(){var R=${ramosJS},C=${JSON.stringify(c.nome)},UF=${JSON.stringify(c.uf)},ch=document.getElementById('chips'),t=document.getElementById('t'),d=document.getElementById('d');
function set(i){var r=R[i];t.textContent=r.charAt(0).toUpperCase()+r.slice(1)+' em '+C+' ('+UF+'): horários, endereço e WhatsApp';d.textContent='Veja o que atendemos, como chegar e tire as dúvidas antes de ir. Atendimento em '+C+'.';[].forEach.call(ch.children,function(b,j){b.setAttribute('aria-pressed',j===i)})}
R.forEach(function(r,i){var b=document.createElement('button');b.type='button';b.textContent=r.charAt(0).toUpperCase()+r.slice(1);b.onclick=function(){set(i)};ch.appendChild(b)});set(0)})();</script>

<h2>${esc(c.nome)}: o que isso muda para o seu site</h2>
<p>${esc(c.fato)}</p>
<p>${esc(REGIAO_TXT[c.regiao])}</p>
<ul class="lst"><li>O nome de ${esc(c.nome)} aparece onde o cliente procura: título, texto e endereço de atendimento.</li><li>Uma página para cada dúvida que o seu cliente já tem antes de comprar.</li><li>Botão de WhatsApp em todas as páginas, para a conversa começar sem atrito.</li></ul>

<h2>Como funciona</h2>
<ol class="steps"><li><b>Você manda o @ do Instagram</b> da empresa, ou o nome e o ramo, pelo WhatsApp.</li><li><b>Eu monto a prévia do site</b> com o que já existe da sua empresa, e você vê antes de decidir.</li><li><b>Você só paga se aprovar.</b> Se não gostar, não paga. Essa oferta vale para sites.</li></ol>

<h2>Dúvidas de quem tem empresa em ${esc(c.nome)}</h2>
${f.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}
<p>Leia também: <a href="/duvidas/quanto-custa-um-site-para-empresa/">quanto custa um site para empresa</a>, <a href="/duvidas/como-aparecer-no-google/">como a empresa aparece no Google</a> e <a href="/duvidas/site-ou-instagram/">site ou Instagram</a>.</p>

<h2>Site para o seu ramo</h2>
<div class="cidades">${RAMOS.map(([s, n]) => `<a href="/site-para/${s}/">${n}</a>`).join('')}</div>

<div class="autor"><b>Júlio César</b>, fundador da Girofy. Eu desenho, construo e acompanho cada projeto. A Girofy é uma empresa online e atende todo o Brasil${c.local ? `; em ${esc(c.nome)} e região também atendo pessoalmente` : ''}.</div>

<div class="cta"><h2>Quer ver o site da sua empresa em ${esc(c.nome)}?</h2><p>Mande o @ do Instagram. A prévia vem antes de qualquer pagamento.</p><a class="pill" href="${wa(msg)}" data-wa>Pedir a prévia no WhatsApp</a></div>

<div class="more"><h3>Leia também</h3><p><a href="/sites/">Criação de sites</a> · <a href="/sistemas/">Sistemas sob medida</a> · <a href="/ia-e-automacao/">IA e automação</a></p>
<h3>Outras cidades</h3><div class="cidades">${viz.map(v => `<a href="/criacao-de-sites/${v.slug}/">${esc(v.nome)}</a>`).join('')}<a href="/criacao-de-sites/">Todas as cidades</a></div></div>
</main>
${FOOTER}
${TRACK}
</body></html>
`;
}

function hub() {
  const url = `${SITE}/criacao-de-sites/`;
  const title = 'Criação de sites por cidade, em todo o Brasil | Girofy';
  const desc = 'A Girofy cria sites para empresas de todo o Brasil. Escolha a sua cidade e peça a prévia do site antes de pagar.';
  const ordem = ['Norte', 'Nordeste', 'Vale do São Francisco', 'Centro-Oeste', 'Sudeste', 'Sul'];
  const secoes = ordem.map(r => {
    const l = cidades.filter(c => c.regiao === r);
    return l.length ? `<h2>${r === 'Vale do São Francisco' ? 'Vale do São Francisco (atendimento também presencial)' : r}</h2><div class="cidades">${l.map(c => `<a href="/criacao-de-sites/${c.slug}/">${esc(c.nome)} (${c.uf})</a>`).join('')}</div>` : '';
  }).join('\n');
  const g = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': url, url, name: title, description: desc, isPartOf: { '@id': SITE + '/#org' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Girofy', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Site na sua cidade', item: url }] },
  ] };
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="pt-BR" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="author" content="Júlio César, Girofy"><meta name="application-name" content="Girofy"><meta name="msvalidate.01" content="22F1E6D57D2BE8ED7387DD7C22C81B91"><meta name="theme-color" content="#F7F6F2">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Girofy"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og/og-home.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/assets/og/og-home.jpg">
${FAVS}
<link rel="preload" href="/assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify(g)}</script>
${STYLE}
${EXTRA_CSS}
</head>
<body>
${HEADER}
<main><div class="bc"><a href="/">Girofy</a> / Site na sua cidade</div>
<span class="kk">Todo o Brasil</span>
<h1>Criação de sites para empresas em todo o Brasil</h1>
<div class="short"><b>Resposta curta.</b> A Girofy é uma empresa online. Escolha a sua cidade, mande o @ do Instagram da empresa e veja a prévia do site antes de pagar.</div>
${secoes}
<p>Não achou a sua cidade? Atendo o Brasil inteiro. <a href="${wa('Oi, Júlio! Minha empresa fica em outra cidade e quero ver a prévia de um site.')}" data-wa>Chame no WhatsApp</a>.</p>
</main>
${FOOTER}
${TRACK}
</body></html>
`;
}

// escreve páginas
const dirHub = path.join(OUT, 'criacao-de-sites');
fs.rmSync(dirHub, { recursive: true, force: true });
fs.mkdirSync(dirHub, { recursive: true });
fs.writeFileSync(path.join(dirHub, 'index.html'), hub());
for (const c of cidades) {
  const d = path.join(dirHub, c.slug);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), pagina(c));
}

// sitemap
const today = new Date().toISOString().slice(0, 10);
let sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
sm = sm.replace(/\s*<url><loc>https:\/\/girofybr\.com\/criacao-de-sites\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
const urls = [`${SITE}/criacao-de-sites/`, ...cidades.map(c => `${SITE}/criacao-de-sites/${c.slug}/`)];
sm = sm.replace('</urlset>', urls.map(u => `<url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sm);

// llms
for (const f of ['llms.txt', 'llms-full.txt']) {
  const p = path.join(OUT, f);
  let t = fs.readFileSync(p, 'utf8');
  t = t.replace(/\n## Criação de sites por cidade[\s\S]*?(?=\n## |$)/, '');
  t = t.trimEnd() + `\n\n## Criação de sites por cidade\n- [Todas as cidades](${SITE}/criacao-de-sites/): páginas de atendimento por cidade (${cidades.length} cidades).\n` + cidades.map(c => `- [${c.nome}, ${c.uf}](${SITE}/criacao-de-sites/${c.slug}/)`).join('\n') + '\n';
  fs.writeFileSync(p, t);
}

// footer nas demais páginas
let n = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!p.startsWith(dirHub)) walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    let h = fs.readFileSync(p, 'utf8');
    if (h.includes('/criacao-de-sites/') || !h.includes('<a href="/ia-e-automacao/">IA e automação</a>')) continue;
    h = h.replace('<a href="/ia-e-automacao/">IA e automação</a>', '<a href="/ia-e-automacao/">IA e automação</a><a href="/criacao-de-sites/">Site na sua cidade</a>');
    fs.writeFileSync(p, h); n++;
  }
})(OUT);
console.log(`ok: ${cidades.length} cidades, hub, sitemap, llms, footer em ${n} páginas`);
