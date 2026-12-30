{
const $ = id => document.getElementById(id);
const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const acha = id => PECAS.find(p => p.id === id);
// As fotos em d/ existem em 450 e 800 px. As de peça antigas existem em 480 e 800 px, as de look em 600 e 1100, as de perto em 480 e 960.
const foto = (nome, alt, extra = "", sizes = "(max-width:760px) 50vw, 25vw") => {
  const [a, b] = nome.startsWith("d/") ? [450, 800] : nome.startsWith("p-") ? [480, 800] : nome.endsWith("-look") ? [600, 1100] : [480, 960];
  return `<img src="img/${nome}-${b}.webp" srcset="img/${nome}-${a}.webp ${a}w, img/${nome}-${b}.webp ${b}w" sizes="${sizes}" width="${b}" height="${Math.round(b * 4 / 3)}" alt="${alt}" ${extra}>`;
};
const LOTE = 24, BOLAS = 8;
// "tem" só vem nas peças com estoque informado: diz os tamanhos disponíveis de cada cor.
const temTam = (p, t) => !p.tem || Object.values(p.tem).some(ts => ts.includes(t));
const temCor = (p, c) => !p.tem || !!p.tem[c];
const temPar = (p, c, t) => !p.tem || !!p.tem[c]?.includes(t);
const esgotada = p => p.tem && !Object.keys(p.tem).length;
for (const f of FASES) f.pontos = f.pontos.filter(x => acha(x.peca));
// Look sem peça à venda e fita sem peça medida somem sozinhos, e voltam quando a peça voltar para a loja.
const looks = FASES.filter(f => f.pontos.length), temMedida = PECAS.some(p => p.medidas);
const some = id => { $(id).hidden = true; document.querySelectorAll(`a[href="#${id}"]`).forEach(a => a.remove()); };
if (!looks.length) some("dia");
if (!temMedida) some("medidas");
document.querySelectorAll(".ceu a").forEach(a => { if (!looks.some(f => a.hash === "#" + f.id)) a.href = "#pecas"; });
const marca = (grupo, valor) => grupo.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === String(valor)));

$("aviso").textContent = LOJA.aviso || "Moda fitness feminina";

// ---------- menu
const inicio = $("inicio"), menu = $("menu");
new IntersectionObserver(([e]) => menu.classList.toggle("solido", !e.isIntersecting), { rootMargin: "-45% 0px 0px" }).observe(inicio);
$("ver").textContent = `Ver as ${PECAS.length} peças`;

// ---------- peças
const grade = $("grade"), filtros = $("filtros");
// Cada linha reúne as peças de um fornecedor. O nome vem da gestão e, a pedido do dono, é o nome do fornecedor.
const linhas = [...new Set(PECAS.map(p => p.linha).filter(Boolean))];
let linhaAtual = "";
const daLinha = () => PECAS.filter(p => !linhaAtual || p.linha === linhaAtual);
$("linhas").hidden = linhas.length < 2;
$("linhas").innerHTML = ["", ...linhas].map(l => `<button data-v="${l}">${l || "Tudo"} <small>${PECAS.filter(p => !l || p.linha === l).length}</small></button>`).join("");
function escolheLinha(l) {
  linhaAtual = l;
  marca($("linhas"), l);
  const tipos = ["Todas", ...new Set(daLinha().map(p => p.tipo))];
  filtros.innerHTML = tipos.map(t => `<button data-v="${t}">${t}</button>`).join("");
  filtra(tipos.includes(tipoAtual) ? tipoAtual : "Todas");
}
const tamanhos = p => esgotada(p) ? `<span>Esgotada</span>` : p.tams.map(t => `<button ${temTam(p, t) ? "" : "disabled"} data-peca="${p.id}" data-tam="${t}" aria-label="${p.nome}, tamanho ${t}">${t}</button>`).join("");
let tipoAtual = "Todas", limite = LOTE;
function filtra(tipo, quantas = LOTE) {
  tipoAtual = tipo; limite = quantas;
  marca(filtros, tipo);
  const lista = daLinha().filter(p => tipo === "Todas" || p.tipo === tipo);
  grade.innerHTML = lista.slice(0, limite).map((p, i) => `${linhas.length > 1 && p.linha && p.linha !== lista[i - 1]?.linha ? `<h3 class="titulo-linha">${p.linha}</h3>` : ""}<article class="card">
    <div class="quadro"><button data-peca="${p.id}" aria-label="Ver ${p.nome}">${foto(p.fotos[0], p.nome, 'loading="lazy"')}${p.fotos[1] ? foto(p.fotos[1], "", 'loading="lazy"') : ""}</button><div class="tams">${tamanhos(p)}</div></div>
    <h3>${p.nome}</h3><p class="preco">${reais(p.preco)}</p>
    <div class="bolas" role="img" aria-label="Cores: ${p.cores.join(", ")}">${p.cores.slice(0, BOLAS).map(c => `<i style="--c:${CORES[c]}"></i>`).join("")}${p.cores.length > BOLAS ? `<small>+${p.cores.length - BOLAS}</small>` : ""}</div></article>`).join("")
    + (temMedida ? `<a class="ajuda" href="#medidas">Em dúvida no tamanho?<span>Conferir na fita</span></a>` : "");
  $("mais").hidden = lista.length <= limite;
  $("mais").textContent = `Ver mais peças (${Math.min(limite, lista.length)} de ${lista.length})`;
}
filtros.onclick = e => { const b = e.target.closest("button"); if (b) filtra(b.dataset.v); };
$("linhas").onclick = e => { const b = e.target.closest("button"); if (b) escolheLinha(b.dataset.v); };
escolheLinha("");
$("mais").onclick = () => { const antes = limite; filtra(tipoAtual, limite + LOTE); grade.querySelectorAll(".card")[antes]?.querySelector("button")?.focus({ preventScroll: true }); };

// ---------- o dia. A lua cobre o sol conforme a noite chega.
const lua = { "amanhecer": 15, "sol-alto": 40, "fim-de-tarde": 9, "noite": 3 };
$("dia").innerHTML = looks.map((f, i) => `<section class="fase ${f.id}" id="${f.id}">
  <div class="cena"><img src="img/${f.id}-look-1100.webp" srcset="img/${f.id}-look-600.webp 600w, img/${f.id}-look-1100.webp 1100w" sizes="(max-width:760px) 100vw, 44vw" width="1100" height="1470" loading="lazy" alt="Look ${f.nome}">
    ${f.pontos.map(p => `<button class="ponto" data-peca="${p.peca}" style="left:${p.x}%;top:${p.y}%" aria-label="Ver ${acha(p.peca).nome}"></button>`).join("")}
    ${f.video ? `<button class="tocar" data-video="${f.video}">Ver em vídeo</button>` : ""}</div>
  <div class="look"><h2><svg width="34" height="34" viewBox="0 0 26 26" aria-hidden="true"><defs><clipPath id="disco${i}"><circle cx="13" cy="13" r="12"/></clipPath></defs><circle cx="13" cy="13" r="12" fill="${f.id === "noite" ? "#e9e4e2" : "#1b191b"}"/><circle cx="${13 + lua[f.id]}" cy="13" r="12" fill="${f.id === "noite" ? "#1b191b" : "#e9e4e2"}" clip-path="url(#disco${i})"/></svg>${f.nome}</h2>
    <blockquote>${f.frase}</blockquote>
    ${f.pontos.map(({ peca }) => { const p = acha(peca); return `<div class="item"><div><h3>${p.nome}</h3><p class="preco">${reais(p.preco)}</p></div><div class="op">${tamanhos(p)}</div><p>${p.texto}</p></div>`; }).join("")}</div>
</section>`).join("");
$("dia").addEventListener("click", e => {
  const b = e.target.closest("[data-video]");
  if (!b) return;
  const v = Object.assign(document.createElement("video"), { src: `video/${b.dataset.video}.mp4`, controls: true, muted: true, loop: true, playsInline: true });
  b.closest(".cena").replaceChildren(v);
  v.focus(); v.play().catch(() => {});
});

// ---------- fita métrica
const fita = $("fita"), numeros = [];
for (let n = MEDIDAS[0].de; n <= MEDIDAS.at(-1).ate; n += 2) numeros.push(n);
fita.innerHTML = numeros.map(n => `<button data-v="${n}">${n}</button>`).join("") + MEDIDAS.map(m => `<span data-t="${m.tam}" style="grid-column:span ${(m.ate - m.de) / 2 + 1}">${m.tam}</span>`).join("");
function mede(n) {
  marca(fita, n);
  const m = MEDIDAS.find(x => n >= x.de && n <= x.ate), servem = PECAS.filter(p => p.medidas && p.tams.includes(m.tam) && temTam(p, m.tam));
  fita.querySelectorAll("span").forEach(s => s.classList.toggle("vale", s.dataset.t === m.tam));
  $("resposta").innerHTML = `<strong>Seu tamanho é ${m.tam}</strong><div class="op">${servem.map(p => `<button data-peca="${p.id}" data-tam="${m.tam}">${p.nome}</button>`).join("")}</div>
  <small>${servem.length === 1 ? "Por enquanto, só esta peça tem medida conferida nesse tamanho. " : ""}A numeração vem da ficha do macacão longo run e vale para as peças acima. Nas outras, ou se ficar entre dois tamanhos, pergunte antes de fechar o pedido.</small>`;
}
fita.onclick = e => { const b = e.target.closest("button"); if (b) mede(+b.dataset.v); };
if (temMedida) mede(46);

// ---------- janela da peça
const jPeca = $("peca"), jSacola = $("sacola");
function abrePeca(id, tam) {
  const p = acha(id);
  let cor = null, t = tam || (p.tams.length === 1 ? p.tams[0] : null);
  jPeca.innerHTML = `<button class="fechar" data-fecha aria-label="Fechar">×</button><div class="dentro">
    <div class="galeria" tabindex="0" aria-label="Fotos da peça">${p.fotos.map((f, i) => foto(f, `${p.nome}, foto ${i + 1}`, "", "(max-width:760px) 86vw, 520px")).join("")}</div>
    <div class="info"><h2 id="peca-nome">${p.nome}</h2><p class="preco">${reais(p.preco)}</p>${p.texto ? `<p>${p.texto}</p>` : ""}
    <div><h3>Cor</h3><div class="op" id="op-cor">${p.cores.map(c => `<button class="cor" ${temCor(p, c) ? "" : "disabled"} data-v="${c}"><i style="--c:${CORES[c]}"></i>${c}</button>`).join("")}</div></div>
    <div><h3>Tamanho</h3><div class="op" id="op-tam">${p.tams.map(x => { const m = p.medidas && MEDIDAS.find(y => y.tam === x); return `<button data-v="${x}">${x}${m ? ` (${m.de} a ${m.ate})` : ""}</button>`; }).join("")}</div></div>
    <p class="erro" id="erro" role="alert"></p><button class="cheio" id="por">Colocar na sacola</button></div></div>`;
  // Combinação sem estoque fica desligada; se a cor nova não tem o tamanho escolhido, ele é solto.
  const ajusta = () => {
    if (cor && t && !temPar(p, cor, t)) t = null;
    marca($("op-cor"), cor); marca($("op-tam"), t);
    $("op-tam").querySelectorAll("button").forEach(b => b.disabled = cor ? !temPar(p, cor, b.dataset.v) : !temTam(p, b.dataset.v));
  };
  if (esgotada(p)) { $("por").disabled = true; $("por").textContent = "Esgotada"; }
  ajusta();
  $("op-cor").onclick = e => { const b = e.target.closest("button"); if (b) { cor = b.dataset.v; ajusta(); $("erro").textContent = ""; } };
  $("op-tam").onclick = e => { const b = e.target.closest("button"); if (b) { t = b.dataset.v; ajusta(); $("erro").textContent = ""; } };
  $("por").onclick = () => {
    if (!cor || !t) { $("erro").textContent = !cor && !t ? "Escolha a cor e o tamanho." : !cor ? "Escolha a cor." : "Escolha o tamanho."; return; }
    const igual = itens.find(i => i.id === id && i.cor === cor && i.tam === t);
    if (igual) igual.qtd++; else itens.push({ id, cor, tam: t, qtd: 1 });
    guarda(); jPeca.close(); abreSacola();
  };
  if (!jPeca.open) jPeca.showModal();
  jPeca.scrollTop = 0;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-peca]");
  if (b) { if (jSacola.open) jSacola.close(); abrePeca(b.dataset.peca, b.dataset.tam); }
  if (e.target.closest("[data-fecha]")) e.target.closest("dialog").close();
  if (e.target === jPeca || e.target === jSacola) e.target.close();
});

// ---------- sacola
let itens = [];
try { itens = JSON.parse(localStorage.getItem("ylva-sacola") || localStorage.getItem("telua-sacola") || "[]").filter(i => { const p = acha(i.id); return p && p.cores.includes(i.cor) && p.tams.includes(i.tam) && temPar(p, i.cor, i.tam) && i.qtd > 0; }); } catch {}
const total = () => itens.reduce((s, i) => s + acha(i.id).preco * i.qtd, 0);
function guarda() {
  $("conta").textContent = itens.reduce((s, i) => s + i.qtd, 0);
  try { localStorage.setItem("ylva-sacola", JSON.stringify(itens)); } catch {}
}
const pedido = () => ["Oi, Ylva! Quero fazer este pedido:", "", ...itens.map(i => `${i.qtd}x ${acha(i.id).nome}, ${i.cor}, tamanho ${i.tam}: ${reais(acha(i.id).preco * i.qtd)}`), "", `Total das peças: ${reais(total())}`, "Pode confirmar a disponibilidade e o frete?"].join("\n");
function desenhaSacola() {
  const fim = LOJA.whatsapp
    ? `<a class="cheio" target="_blank" rel="noopener" href="https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(pedido())}">Enviar pedido no WhatsApp</a>`
    : `<button class="cheio" id="copiar">Copiar pedido</button><p id="copiado" role="status">O WhatsApp da loja ainda não foi ligado. Por enquanto, o botão copia o pedido.</p>`;
  jSacola.innerHTML = `<button class="fechar" data-fecha aria-label="Fechar sacola">×</button><div class="gaveta"><h2 id="sacola-titulo">Sacola</h2>${itens.length ? itens.map((i, n) => {
    const p = acha(i.id);
    return `<div class="linha">${foto(p.fotos[0], "", "", "88px")}<div><b>${p.nome}</b><p>${i.cor}, tamanho ${i.tam}</p><p>${reais(p.preco * i.qtd)}</p><div class="qtd"><button data-n="${n}" data-d="-1" aria-label="Diminuir ${p.nome}">−</button><span>${i.qtd}</span><button data-n="${n}" data-d="1" aria-label="Aumentar ${p.nome}">+</button><button class="tirar" data-n="${n}" data-d="0">Tirar</button></div></div></div>`;
  }).join("") + `<div class="total"><span>Total das peças</span><span>${reais(total())}</span></div><p>O frete é combinado na conversa.</p>${fim}` : `<p>Sua sacola está vazia. Toque no tamanho de uma peça para começar.</p><button class="cheio" data-fecha>Ver as peças</button>`}</div>`;
}
jSacola.addEventListener("click", async e => {
  const b = e.target.closest("[data-d]");
  if (b) {
    const i = itens[b.dataset.n], d = +b.dataset.d;
    i.qtd = d ? i.qtd + d : 0;
    itens = itens.filter(x => x.qtd > 0);
    guarda(); desenhaSacola();
    (jSacola.querySelector(`[data-n="${b.dataset.n}"][data-d="${d}"]`) || jSacola.querySelector(".fechar")).focus();
  }
  if (e.target.id === "copiar") {
    try { await navigator.clipboard.writeText(pedido()); $("copiado").textContent = "Pedido copiado. É só colar na conversa."; }
    catch { $("copiado").textContent = "Não consegui copiar neste navegador."; }
  }
});
function abreSacola() { desenhaSacola(); if (!jSacola.open) jSacola.showModal(); }
$("abrir-sacola").onclick = $("abrir-sacola-2").onclick = abreSacola;
guarda();
}
