// Gera as páginas em data/duvidas-novas.json no estilo de out6/duvidas/site-ou-instagram.
import fs from 'node:fs'; import path from 'node:path';
const ROOT=path.resolve(import.meta.dirname,'..'),OUT=path.join(ROOT,'out6'),SITE='https://girofybr.com';
const items=JSON.parse(fs.readFileSync(path.join(ROOT,'data/duvidas-novas.json'),'utf8'));
const tpl=fs.readFileSync(path.join(OUT,'duvidas/site-ou-instagram/index.html'),'utf8');
const pick=re=>tpl.match(re)[0];
const STYLE=pick(/<style>[\s\S]*?<\/style>/),HEADER=pick(/<header>[\s\S]*?<\/header>/),FOOTER=pick(/<footer>[\s\S]*?<\/footer>/);
const TRACK=tpl.slice(tpl.lastIndexOf('<script>'),tpl.lastIndexOf('</script>')+9);
const FAVS=(tpl.match(/<link rel="icon"[^\n]*/)||[''])[0];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const today=new Date().toISOString().slice(0,10);
const meses=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const d=new Date();const dataBR=`${d.getUTCDate()} de ${meses[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
for(const a of items){
 const url=`${SITE}/duvidas/${a.slug}/`;const title=`${a.titulo} | Girofy`;
 const faq=[[a.titulo,a.curta],...a.secoes.slice(0,2).map(([h,b])=>[h,strip(b)])];
 const g={'@context':'https://schema.org','@graph':[
 {'@type':'Article','@id':url+'#artigo',headline:a.titulo,description:a.desc,inLanguage:'pt-BR',mainEntityOfPage:url,image:SITE+'/assets/og/og-home.jpg',datePublished:today,dateModified:today,author:{'@id':SITE+'/#fundador'},publisher:{'@id':SITE+'/#org'},about:a.tema},
 {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Girofy',item:SITE+'/'},{'@type':'ListItem',position:2,name:'Dúvidas',item:SITE+'/duvidas/'},{'@type':'ListItem',position:3,name:a.titulo,item:url}]},
 {'@type':'FAQPage','@id':url+'#faq',mainEntity:[{'@type':'Question',name:a.titulo,acceptedAnswer:{'@type':'Answer',text:a.curta}}]}]};
 const msg=`Oi, Júlio! Li o guia: ${a.titulo} Quero conversar sobre a minha empresa.`;
 const html=`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(a.desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="pt-BR" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="author" content="Júlio César, Girofy"><meta name="application-name" content="Girofy"><meta name="msvalidate.01" content="22F1E6D57D2BE8ED7387DD7C22C81B91"><meta name="theme-color" content="#F7F6F2">
<meta property="og:type" content="article"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Girofy"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(a.desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og/og-home.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(a.desc)}"><meta name="twitter:image" content="${SITE}/assets/og/og-home.jpg">
${FAVS}
<link rel="preload" href="/assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify(g)}</script>
${STYLE}
</head>
<body>
${HEADER}
<main><div class="bc"><a href="/">Girofy</a> / <a href="/duvidas/">Dúvidas</a> / ${esc(a.tema)}</div>
<span class="kk">${esc(a.tema)}</span><h1>${esc(a.titulo)}</h1>
<p class="by">Por Júlio César, fundador da Girofy. Atualizado em ${dataBR}.</p>
<div class="short"><b>Resposta curta</b>${esc(a.curta)}</div>
${a.secoes.map(([h,b])=>`<h2>${esc(h)}</h2>${b}`).join('')}
<div class="autor"><b>Júlio César</b><span>Fundador da Girofy. Faz sites, sistemas e automações com IA para empresas de todo o Brasil e responde direto no WhatsApp.</span></div>
<div class="cta"><h2>Quer resolver isso na sua empresa?</h2><p>Mande o @ do Instagram da empresa. O fundador responde direto, sem intermediário.</p><a href="https://wa.me/5574988126578?text=${encodeURIComponent(msg)}" data-wa>Chamar no WhatsApp</a></div>
<div class="more"><b>Leia também</b>${a.leia.map(([h,t])=>`<a href="${h}">${esc(t)} <span>→</span></a>`).join('')}</div></main>
${FOOTER}
${TRACK}
</body></html>
`;
 fs.mkdirSync(path.join(OUT,'duvidas',a.slug),{recursive:true});fs.writeFileSync(path.join(OUT,'duvidas',a.slug,'index.html'),html);
}
// hub /duvidas/
const hp=path.join(OUT,'duvidas/index.html');let hub=fs.readFileSync(hp,'utf8');
hub=hub.replace(/<div class="grp" id="novas">[\s\S]*?<\/div><\/div>/,'');
hub=hub.replace('</main>',`<div class="grp" id="novas"><h2>Como a Girofy trabalha</h2><div class="more" style="margin-top:0">${items.map(a=>`<a href="/duvidas/${a.slug}/">${esc(a.titulo)} <span>→</span></a>`).join('')}</div></div></main>`);
fs.writeFileSync(hp,hub);
// sitemap + llms
let sm=fs.readFileSync(path.join(OUT,'sitemap.xml'),'utf8');
for(const a of items){const u=`${SITE}/duvidas/${a.slug}/`;if(!sm.includes(`<loc>${u}</loc>`))sm=sm.replace('</urlset>',`<url><loc>${u}</loc><lastmod>${today}</lastmod></url>\n</urlset>`)}
fs.writeFileSync(path.join(OUT,'sitemap.xml'),sm);
for(const f of['llms.txt','llms-full.txt']){const p=path.join(OUT,f);let t=fs.readFileSync(p,'utf8');
 for(const a of items){const u=`${SITE}/duvidas/${a.slug}/`;if(!t.includes(u))t=t.trimEnd()+`\n- [${a.titulo}](${u}): ${a.desc}\n`}fs.writeFileSync(p,t)}
console.log('ok',items.length);
