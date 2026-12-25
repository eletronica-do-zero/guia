const $ = (s) => document.querySelector(s);
const CHAVE = "tutorial-robo";
// "aberto" guarda o id do passo, e não o número: assim o guia pode ganhar passos sem tirar ninguém do lugar.
const estado = { aberto: "", feitos: {}, porta: "" };
try { Object.assign(estado, JSON.parse(localStorage.getItem(CHAVE))); } catch { /* navegador sem memória: começa do zero */ }
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* segue sem guardar */ } };

// A lista antiga agrupava o amplificador com o alto-falante e as duas ferramentas.
if (estado.feitos["comeco:7"] === undefined) {
  const antigos = [0, 1, 2, 3, 3, 4, 5, 5].map((i) => !!estado.feitos[`comeco:${i}`]);
  antigos.forEach((feito, i) => { estado.feitos[`comeco:${i}`] = feito; });
  salvar();
}
// Quem já tinha terminado estes passos não precisa marcar as ações, que são novas.
for (const p of PASSOS.filter((x) => x.acoes)) {
  const ids = idsDasAcoes(p);
  if (estado.feitos[`${p.id}:0`] && ids.every((id) => estado.feitos[id] === undefined)) ids.forEach((id) => { estado.feitos[id] = true; });
}
let atual = 0; // posição do passo aberto em PASSOS

const placa = new Placa($("#placa"));
let selecionado = null; // fio ou ação que o ponteiro está mostrando
let recemMarcado = null; // o ponteiro ainda está em cima dele: não volta a imagem para trás

const marcado = (id) => !!estado.feitos[id];
const fiosAte = (n) => PASSOS.slice(0, n).flatMap((p) => p.fios || []);

// Tudo que precisa de um "feito" no passo.
function tarefas(p) {
  const itens = (p.materiais || p.confere || []).map((_, i) => `${p.id}:${i}`);
  if (p.fios) itens.unshift(`${p.id}:usb`, ...p.fios);
  if (p.acoes) itens.unshift(...idsDasAcoes(p));
  if (p.explorar === "desafio" || p.porta) itens.push(`${p.id}:ok`);
  return itens;
}
// Função comum, e não const, porque a página já usa ao carregar.
function idsDasAcoes(p) { return p.acoes().map((_, i) => `${p.id}:acao${i}`); }
const completo = (p) => tarefas(p).every(marcado);

const caixa = (id, conteudo, extra = "", foto = "") =>
  `<label class="item ${extra}"><input type="checkbox" data-id="${id}" ${marcado(id) ? "checked" : ""}>
    ${foto ? `<img src="fotos/${foto}.jpg" alt="" width="640" height="640">` : ""}
    <span>${conteudo}</span></label>`;

const ponta = (p) => p.startsWith("T:") ? `pino <b>${p.slice(2)}</b> da tela`
  : /^[+-]/.test(p) ? `<b>trilho ${p[0] === "+" ? "vermelho (+)" : "azul (−)"}</b> da direita (qualquer furo livre na metade de cima)`
  : `furo <b>${p}</b>`;

// O fio ou a ação da vez: é o que aparece na imagem.
function itemAtual(p) {
  if (p.acoes) {
    const ids = idsDasAcoes(p);
    return selecionado ?? ids.find((id) => !marcado(id)) ?? ids.at(-1);
  }
  if (!p.fios || !marcado(`${p.id}:usb`)) return null;
  return selecionado ?? p.fios.find((id) => !marcado(id)) ?? null;
}

const destacar = (id) => document.querySelectorAll("[data-ver]").forEach((x) => x.classList.toggle("atual", x.dataset.ver === id));

function listaDeFios(p) {
  const preso = !marcado(`${p.id}:usb`);
  const atual = itemAtual(p);
  const linhas = p.fios.map((id) => {
    const f = FIOS[id];
    return `<li class="${id === atual ? "atual" : ""}" data-ver="${id}">${caixa(id,
      `<i class="cor" style="background:${CORES[f.cor]}"></i><span><b class="fio-nome">${f.nome}</b><span class="rota">Do ${ponta(f.de)} ao ${ponta(f.para)}</span></span>`)}</li>`;
  });
  return `<div class="lista">${caixa(`${p.id}:usb`, `<b>${SEM_USB}</b>`, "trava")}</div>
    ${preso ? `<p class="nota">Marque que o USB está fora para liberar os fios.</p>` : ""}
    <ol class="lista fios-lista" ${preso ? "inert" : ""}>${linhas.join("")}</ol>`;
}

const PORTAS = {
  serial: "<b>COM</b> ou <b>UART</b>",
  nativa: "<b>USB</b> ou <b>OTG</b>",
  naosei: "Não sei, ou não tem nada escrito",
};

function listaDeAcoes(p) {
  const daVez = itemAtual(p), ids = idsDasAcoes(p);
  return `<ol class="lista acoes">${p.acoes(estado.porta).map((a, i) => `<li class="${ids[i] === daVez ? "atual" : ""}" data-ver="${ids[i]}">
    ${caixa(ids[i], `<b class="acao-nome">${i + 1}. ${a.nome}</b>${a.html}`)}${print(a.print, a.alt)}</li>`).join("")}</ol>`;
}

const JUMPERS_SVG = (() => {
  const corpo = (x) => `<rect x="${x - 34}" y="-13" width="68" height="26" rx="3" fill="#1b1c20"/>`;
  const macho = (x, lado) => corpo(x) + `<rect x="${lado > 0 ? x + 34 : x - 84}" y="-3" width="50" height="6" fill="#d9d3c4"/>`;
  const femea = (x, lado) => corpo(x) + `<rect x="${lado > 0 ? x + 20 : x - 34}" y="-5" width="14" height="10" fill="#f3ece1"/>`;
  const linha = (y, cor, a, b, nome, uso) => `<g transform="translate(0 ${y})"><text x="260" y="-38" class="legenda">${nome}</text>
    <path d="M120 0C190 -26 330 26 400 0" stroke="${cor}" stroke-width="9" fill="none"/>${a}${b}<text x="260" y="52" class="legenda fraca">${uso}</text></g>`;
  return `<svg viewBox="0 0 520 460" role="img" aria-label="Jumpers macho-macho, macho-fêmea e fêmea-fêmea">
    ${linha(70, "#d8322b", macho(120, -1), macho(400, 1), "Macho–macho", "de furo para furo")}
    ${linha(225, "#e8b40c", macho(120, -1), femea(400, 1), "Macho–fêmea", "do furo para o pino da tela")}
    ${linha(380, "#2f6fd0", femea(120, -1), femea(400, 1), "Fêmea–fêmea", "não vamos usar")}</svg>`;
})();

const SOLDA_SVG = (() => {
  const placaCortada = (l) => `<rect x="${-l}" y="40" width="${2 * l}" height="16" fill="#1766a6"/>`;
  const haste = (x) => `<rect x="${x - 30}" y="34" width="60" height="6" fill="#d9a441"/><rect x="${x - 6}" y="-46" width="12" height="130" fill="#8f8c84"/>`;
  const nomes = (nome, explica, boa) => `<text y="114" class="legenda${boa ? " boa" : ""}">${nome}</text><text y="138" class="legenda fraca">${explica}</text>`;
  const um = (x, y, forma, ...n) => `<g transform="translate(${x} ${y})">${placaCortada(70)}${haste(0)}${forma}${nomes(...n)}</g>`;
  return `<svg viewBox="0 0 520 450" role="img" aria-label="Comparação entre uma solda boa e três ruins">
    ${um(135, 60, `<path d="M-28 34C-12 28 -8 8 -6 -14H6C8 8 12 28 28 34Z" fill="#dfe3e6"/>`, "Boa", "cone liso e brilhante", true)}
    ${um(385, 60, `<circle cy="2" r="21" fill="#a9adb0"/>`, "Fria", "bolinha solta do anel")}
    ${um(135, 290, `<path d="M-12 34C-8 30 -7 24 -6 18H6C7 24 8 30 12 34Z" fill="#c5c9cc"/>`, "Pouca", "ainda aparece o anel")}
    <g transform="translate(385 290)">${placaCortada(100)}${haste(-35)}${haste(35)}
      <path d="M-62 34C-46 24 -44 4 -35 -8C-20 -16 20 -16 35 -8C44 4 46 24 62 34Z" fill="#c5c9cc"/>${nomes("Ponte", "uniu dois pinos: refaça")}</g></svg>`;
})();

function desenharEtapas() {
  const daVez = PASSOS[atual].etapa;
  $("#etapas").innerHTML = ETAPAS.map((nome, i) => {
    // O teste rápido é opcional: não tem caixa para marcar, então não segura o ✓ da etapa.
    const pronta = PASSOS.filter((p) => p.etapa === i && p.explorar !== "desafio").every(completo);
    return `<li class="${pronta ? "pronta" : ""}"><button data-etapa="${i}" ${i === daVez ? 'aria-current="step"' : ""}>
      <i>${pronta ? "✓" : i + 1}</i><span>${nome}</span></button></li>`;
  }).join("");
  // No celular a trilha não cabe inteira: centraliza a etapa atual.
  const nav = $(".etapas"), li = $(".etapas [aria-current]").parentElement;
  nav.scrollLeft = li.offsetLeft + li.offsetWidth / 2 - nav.clientWidth / 2;
}

// Círculos e nomes por cima da foto, nas coordenadas dela (640 × 640).
const desenharMarcas = (marcas = []) => marcas.map(({ x, y, r, nome, nx, ny, cor = "" }) => {
  if (!nome) return `<circle class="marca ${cor}" cx="${x}" cy="${y}" r="${r}"/>`;
  const largura = nome.length * 12.5 + 22, d = Math.hypot(nx - x, ny - y);
  return `<path class="marca-linha ${cor}" d="M${x + ((nx - x) / d) * r} ${y + ((ny - y) / d) * r}L${nx} ${ny}"/>
    <circle class="marca ${cor}" cx="${x}" cy="${y}" r="${r}"/>
    <rect class="marca-fundo ${cor}" x="${nx - largura / 2}" y="${ny - 19}" width="${largura}" height="38" rx="4"/>
    <text class="marca-nome" x="${nx}" y="${ny + 8}">${nome}</text>`;
}).join("");

const LOGO = `<img class="logo" src="fotos/arduino-ide.png" width="512" height="512" alt="Logo do Arduino IDE: símbolo do infinito com os sinais de menos e mais">`;
const DESENHOS = { jumpers: JUMPERS_SVG, solda: SOLDA_SVG, logo: LOGO };

const OLHOS = `<g class="olhos-foto"><rect x="243" y="256" width="55" height="102" rx="27.5"/><rect x="342" y="256" width="55" height="102" rx="27.5"/></g>`;

function desenharVisual(p) {
  const tipo = p.materiais ? "materiais" : p.print || p.acoes ? "print" : p.foto ? "foto" : p.visual ? "desenho" : "placa";
  $("#visual").dataset.tipo = tipo;
  $("#visual").classList.toggle("com-acoes", !!p.acoes);
  $("#visual").classList.toggle("com-logo", p.visual === "logo");
  $("#marcas").innerHTML = p.olhos ? OLHOS : desenharMarcas(p.marcas);
  if (tipo === "materiais") {
    $("#materiais").innerHTML = p.materiais.map(([foto, nome], i) => caixa(`${p.id}:${i}`, nome, "", foto)).join("");
  }
  if (tipo === "print") {
    const n = p.acoes ? idsDasAcoes(p).indexOf(itemAtual(p)) : -1;
    const { print: nome, alt, nome: legenda } = p.acoes ? p.acoes(estado.porta)[n] : p;
    $("#print").innerHTML = print(nome, alt) + (legenda ? `<p class="legenda-print"><b>${n + 1}.</b> ${legenda}</p>` : "");
  }
  if (tipo === "foto" && !$("#foto").src.endsWith(`/${p.foto}.jpg`)) {
    // Imagem nova a cada troca: assim a foto anterior não fica na tela enquanto a próxima carrega.
    $("#foto").replaceWith(Object.assign(new Image(), { id: "foto", src: `fotos/${p.foto}.jpg` }));
  }
  if (tipo === "foto") $("#foto").alt = p.alt;
  if (tipo === "desenho") $("#desenho").innerHTML = DESENHOS[p.visual];
  if (tipo !== "placa") return;

  $("#placa").classList.toggle("explorar", !!p.explorar);
  if (p.explorar) {
    placa.mostrar({ foco: FOCO.topo });
    if (p.explorar === "desafio") placa.camada("marcas").innerHTML = etiqueta("c10", "baixo");
    else placa.unir("h8");
    return;
  }
  // Só aparecem os fios das peças que estão no desenho deste passo.
  const visivel = (id) => id.startsWith("energia") || p.placa.pecas.some((x) => id.startsWith(x + "-"));
  const fios = [...fiosAte(atual), ...(p.fios || [])].filter((id) => visivel(id) && marcado(id));
  placa.mostrar({ ...p.placa, fios, ativo: itemAtual(p) });
}

// Na tela grande a imagem fica parada, no meio da altura do texto ao lado. Se o texto não couber, no meio da tela.
// Abrir uma ajuda aumenta o texto, mas não chama esta função: assim a imagem não anda durante a leitura.
function centralizar() {
  const topo = (e) => e.getBoundingClientRect().top;
  const artigo = $("#passo"), folga = parseFloat(getComputedStyle($("main")).paddingTop);
  const texto = artigo.lastElementChild.getBoundingClientRect().bottom - topo(artigo);
  const livre = topo($(".rodape")) - $(".etapas").offsetHeight - 2 * folga;
  const sobra = Math.min(texto, livre) - $("#visual").offsetHeight;
  $("#visual").style.setProperty("--centro", `${Math.max(0, sobra / 2)}px`);
}

const ACERTO = "Isso. Os furos a, b, c, d e e da fileira 10 são um ponto só.";

const COMO_ENVIAR = `<details class="ajuda"><summary>Como mando o programa para a placa?</summary>
  <ol><li>Clique em Copiar programa.</li><li>No Arduino, abra ${caminho("File", "New Sketch")} (Arquivo → Novo Sketch).</li><li>Apague tudo e cole.</li><li>Clique na seta, o Upload (Carregar).</li><li>Espere aparecer <samp>Hard resetting via RTS pin</samp>.</li></ol></details>`;

const desenharPrograma = (p) => `<div class="programa"><button class="principal" data-copiar="${p.programa}">Copiar programa</button>
  <details><summary>Ver o programa</summary><pre><code></code></pre></details>${p.acoes ? "" : COMO_ENVIAR}</div>`;

const convitePix = () => `<img class="pix-qr" src="fotos/${PIX.qr}" width="220" height="220" alt="QR code do Pix">
  <p class="pix-chave">Chave Pix: <b>${PIX.chave}</b></p>
  <button type="button" class="principal" data-copiar-pix>Copiar código Pix</button><code class="pix-codigo" hidden>${PIX.codigo}</code>`;

function desenharPasso({ rolar = false } = {}) {
  const p = PASSOS[atual];
  const daEtapa = PASSOS.filter((x) => x.etapa === p.etapa);
  const faltando = p.energia ? fiosAte(atual).filter((id) => !marcado(id)) : [];

  $("#passo").innerHTML = `
    <p class="onde">${ETAPAS[p.etapa]}, passo ${daEtapa.indexOf(p) + 1} de ${daEtapa.length}</p>
    <h1>${p.titulo}</h1>
    ${faltando.length ? `<div class="alerta"><b>Não ligue o USB ainda.</b> Estes fios não foram marcados como prontos:<ul>${faltando.map((id) => `<li>${FIOS[id].nome}</li>`).join("")}</ul></div>` : ""}
    ${p.energia ? `<p class="aviso">Use a <b>mesma entrada USB</b> que você marcou na placa.</p>` : ""}
    ${p.html}
    ${p.explorar === "desafio" ? `<p class="resposta" id="resposta" aria-live="polite">${marcado(`${p.id}:ok`) ? ACERTO : ""}</p>` : ""}
    ${p.porta ? `<div class="lista">${Object.entries(PORTAS).map(([v, t]) => `<label class="item"><input type="radio" name="porta" value="${v}" ${estado.porta === v ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>` : ""}
    ${p.fios ? listaDeFios(p) : ""}
    ${p.programa ? desenharPrograma(p) : ""}
    ${p.acoes ? listaDeAcoes(p) : ""}
    ${p.confere ? `<h2>${p.confereTitulo || "Antes de seguir"}</h2><div class="lista">${p.confere.map((t, i) => caixa(`${p.id}:${i}`, t)).join("")}</div>` : ""}
    ${p.depois || ""}
    ${p.apoio && PIX.ativo ? `<section class="apoio"><h2>Gostou do guia?</h2>
      <p>Ele é grátis. Se valeu a pena para você, mande um Pix de qualquer valor e contribua para os próximos episódios da série.</p>${convitePix()}</section>` : ""}
    ${p.ajuda ? `<h2>${p.ajudaTitulo || "Não deu certo?"}</h2>${p.ajuda.map(([a, b]) => `<details class="ajuda"><summary>${a}</summary><div>${b}</div></details>`).join("")}` : ""}`;
  if (p.programa) $("#passo pre code").textContent = PROGRAMAS[p.programa];

  desenharVisual(p);
  atualizar();
  centralizar();
  if (rolar) {
    scrollTo(0, 0);
    $("#passo").focus({ preventScroll: true });
  }
}

function atualizar() {
  const passo = PASSOS[atual];
  const falta = tarefas(passo).filter((t) => !marcado(t)).length;
  if (passo.materiais) {
    const total = passo.materiais.length;
    $("#contagem-materiais").textContent = `${total - falta} de ${total}`;
    $("#progresso-materiais").max = total;
    $("#progresso-materiais").value = total - falta;
  }
  $("#voltar").disabled = atual === 0;
  $("#avancar").hidden = atual === PASSOS.length - 1;
  $("#avancar").classList.toggle("pendente", falta > 0);
  $("#avancar").textContent = falta ? "Pular" : "Próximo";
  $("#situacao").textContent = falta ? (falta === 1 ? "Falta 1 item" : `Faltam ${falta} itens`) : "";
  desenharEtapas();
}

function irPara(n) {
  atual = Math.min(Math.max(n, 0), PASSOS.length - 1);
  estado.aberto = PASSOS[atual].id;
  selecionado = null;
  salvar();
  history.replaceState(null, "", "#" + PASSOS[atual].id);
  desenharPasso({ rolar: true });
}

$("#voltar").onclick = () => irPara(atual - 1);
$("#avancar").onclick = () => irPara(atual + 1);
$("#etapas").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) irPara(PASSOS.findIndex((p) => p.etapa === +b.dataset.etapa));
};

$("main").addEventListener("change", (e) => {
  const p = PASSOS[atual];
  if (e.target.name === "porta") {
    estado.porta = e.target.value;
    estado.feitos[`${p.id}:ok`] = true;
  } else {
    estado.feitos[e.target.dataset.id] = e.target.checked;
  }
  salvar();
  if (e.target.dataset.id === "ola:0" && e.target.checked) convidar();
  if (!p.fios && !e.target.closest(".acoes")) return atualizar();

  selecionado = null;
  recemMarcado = e.target.dataset.id;
  if (p.fios) desenharPasso();
  else {
    destacar(itemAtual(p));
    desenharVisual(p);
    atualizar();
    centralizar();
  }
  // Leva o foco ao próximo item, para dar para seguir pelo teclado.
  const proximo = $(".fios-lista .atual input, .acoes .atual input") || $(`[data-id="${e.target.dataset.id}"]`);
  proximo.focus({ preventScroll: true });
  proximo.closest(".item").scrollIntoView({ block: "nearest" });
});

// Passar o ponteiro ou chegar pelo teclado mostra aquele fio ou aquela ação na imagem, sem marcar.
function mostrarItem(e) {
  const p = PASSOS[atual], li = e.target.closest("[data-ver]");
  if (!li || e.pointerType === "touch" || li.dataset.ver === itemAtual(p) || li.dataset.ver === recemMarcado) return;
  recemMarcado = null;
  selecionado = li.dataset.ver;
  destacar(selecionado);
  desenharVisual(p);
  if (p.acoes) centralizar();
}
$("#passo").addEventListener("pointerover", mostrarItem);
$("#passo").addEventListener("focusin", mostrarItem);

$("#passo").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copiar]");
  if (!b) return;
  try {
    await navigator.clipboard.writeText(PROGRAMAS[b.dataset.copiar]);
    b.textContent = "Copiado";
  } catch {
    // O navegador não deixou copiar: abre e seleciona o texto.
    const d = b.parentElement.querySelector("details");
    d.open = true;
    getSelection().selectAllChildren(d.querySelector("code"));
    b.textContent = "Agora copie: Ctrl+C ou Cmd+C";
  }
  setTimeout(() => { b.textContent = "Copiar programa"; }, 2500);
});

// O convite do Pix aparece uma vez só, no primeiro sinal de vida do robô.
function convidar() {
  if (!PIX.ativo || estado.convidado) return;
  estado.convidado = true;
  salvar();
  $("#pix-conteudo").innerHTML = convitePix();
  $("#pix").showModal();
}
$("#pix-fechar").onclick = () => $("#pix").close();
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copiar-pix]");
  if (!b) return;
  try {
    await navigator.clipboard.writeText(PIX.codigo);
    b.textContent = "Código copiado";
  } catch {
    // O navegador não deixou copiar: mostra e seleciona o código.
    b.nextElementSibling.hidden = false;
    getSelection().selectAllChildren(b.nextElementSibling);
  }
});

// Prints abrem ampliados por cima da página.
document.addEventListener("click", (e) => {
  const b = e.target.closest(".print");
  if (!b) return;
  $("#ampliado div").replaceChildren(b.firstElementChild.cloneNode());
  $("#ampliado").style = b.getAttribute("style");
  $("#ampliado").showModal();
});
$("#ampliado").onclick = () => $("#ampliado").close();

$("#placa").addEventListener("click", (e) => {
  const p = PASSOS[atual], furo = e.target.dataset.furo;
  if (!p.explorar || !furo) return;
  const unidos = placa.unir(furo);
  if (p.explorar !== "desafio") return;

  const certo = furo !== "c10" && unidos.includes("c10");
  if (certo) {
    estado.feitos[`${p.id}:ok`] = true;
    salvar();
  } else {
    placa.camada("marcas").innerHTML += etiqueta("c10", "baixo");
  }
  $("#resposta").textContent = certo ? ACERTO
    : furo === "c10" ? "Esse é o próprio c10. Escolha outro furo."
    : /^[f-j]10$/.test(furo) ? "Quase. A fileira é a 10, mas a canaleta central separa os dois lados."
    : "Esse não. Os furos ligados ao c10 ficam na mesma fileira, do mesmo lado da canaleta.";
  atualizar();
});

addEventListener("hashchange", () => {
  const n = PASSOS.findIndex((p) => "#" + p.id === location.hash);
  if (n >= 0 && n !== atual) irPara(n);
});

const achar = (id) => PASSOS.findIndex((p) => p.id === id);
atual = Math.max(achar(location.hash.slice(1)), 0) || Math.max(achar(estado.aberto), 0);
desenharPasso();

addEventListener("resize", centralizar);
document.fonts.ready.then(centralizar);
