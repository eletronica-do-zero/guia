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
let atual = 0; // posição do passo aberto em PASSOS

const placa = new Placa($("#placa"));
let selecionado = null; // fio que o ponteiro está mostrando

const marcado = (id) => !!estado.feitos[id];
const fiosAte = (n) => PASSOS.slice(0, n).flatMap((p) => p.fios || []);

// Tudo que precisa de um "feito" no passo.
function tarefas(p) {
  const itens = (p.materiais || p.confere || []).map((_, i) => `${p.id}:${i}`);
  if (p.fios) itens.unshift(`${p.id}:usb`, ...p.fios);
  if (p.explorar === "desafio" || p.porta) itens.push(`${p.id}:ok`);
  return itens;
}
const completo = (p) => tarefas(p).every(marcado);

const caixa = (id, conteudo, extra = "", foto = "") =>
  `<label class="item ${extra}"><input type="checkbox" data-id="${id}" ${marcado(id) ? "checked" : ""}>
    ${foto ? `<img src="fotos/${foto}.jpg" alt="" width="640" height="640">` : ""}
    <span>${conteudo}</span></label>`;

const ponta = (p) => p.startsWith("T:") ? `pino <b>${p.slice(2)}</b> da tela`
  : /^[+-]/.test(p) ? `<b>trilho ${p[0] === "+" ? "vermelho (+)" : "azul (−)"}</b> da direita (qualquer furo livre na metade de cima)`
  : `furo <b>${p}</b>`;

function fioAtual(p) {
  if (!p.fios || !marcado(`${p.id}:usb`)) return null;
  return selecionado ?? p.fios.find((id) => !marcado(id)) ?? null;
}

function listaDeFios(p) {
  const preso = !marcado(`${p.id}:usb`);
  const atual = fioAtual(p);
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

function ajustesDaPlaca() {
  const cdc = estado.porta === "nativa" ? "Enabled" : "Disabled";
  const linhas = [
    [`${caminho("Tools", "Board", "esp32", "ESP32S3 Dev Module")} <b>Faça este primeiro.</b> As outras opções só aparecem depois dele. A imagem principal deste passo mostra os cliques.`, ""],
    [`${caminho("Tools", "Port")} Escolha o nome que surgiu no passo anterior. No print é COM3. <b>O seu pode ser outro.</b>`,
      print("2-porta", "Menu Tools, depois Port e COM3")],
    [`${caminho("Tools", "USB CDC On Boot", cdc)} Se já estiver em <b>${cdc}</b>, não mexa.`,
      cdc === "Disabled" ? print("3-usb-cdc", "Linha USB CDC On Boot no menu Tools") : ""],
    [`${caminho("Tools", "Flash Size", "16MB (128Mb)")}`,
      print("4-flash-size", "Flash Size com a opção 16MB marcada")],
    [`${caminho("Tools", "PSRAM", "OPI PSRAM")} Se não achar, role o menu para baixo.`,
      print("5-psram", "PSRAM com a opção OPI PSRAM marcada")],
  ];
  return `<ol>${linhas.map(([texto, imagem]) => `<li>${texto}${imagem}</li>`).join("")}</ol>
    ${estado.porta === "serial" || estado.porta === "nativa" ? "" : `<p class="nota">O terceiro ajuste depende da entrada USB que você usou. Como você ainda não sabe qual é, comece com Disabled. Se a mensagem não aparecer no próximo passo, troque para Enabled.</p>`}`;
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
    const pronta = PASSOS.filter((p) => p.etapa === i).every(completo);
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

const OLHOS = `<g class="olhos-foto"><rect x="243" y="256" width="55" height="102" rx="27.5"/><rect x="342" y="256" width="55" height="102" rx="27.5"/></g>`;

function desenharVisual(p) {
  const tipo = p.materiais ? "materiais" : p.print ? "print" : p.foto ? "foto" : p.visual ? "desenho" : "placa";
  $("#visual").dataset.tipo = tipo;
  $("#visual").classList.toggle("com-marcas", !!p.marcas);
  $("#marcas").setAttribute("preserveAspectRatio", p.marcas ? "xMidYMid meet" : "xMidYMid slice"); // igual ao object-fit da foto
  $("#marcas").innerHTML = p.olhos ? OLHOS : desenharMarcas(p.marcas);
  if (tipo === "materiais") {
    $("#materiais").innerHTML = p.materiais.map(([foto, nome], i) => caixa(`${p.id}:${i}`, nome, "", foto)).join("");
  }
  if (tipo === "print") $("#print").innerHTML = print(p.print, p.alt);
  if (tipo === "foto" && !$("#foto").src.endsWith(`/${p.foto}.jpg`)) {
    // Imagem nova a cada troca: assim a foto anterior não fica na tela enquanto a próxima carrega.
    $("#foto").replaceWith(Object.assign(new Image(), { id: "foto", src: `fotos/${p.foto}.jpg` }));
  }
  if (tipo === "foto") $("#foto").alt = p.alt;
  if (tipo === "desenho") $("#desenho").innerHTML = p.visual === "solda" ? SOLDA_SVG : JUMPERS_SVG;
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
  placa.mostrar({ ...p.placa, fios, ativo: fioAtual(p) });
}

const ACERTO = "Isso. Os furos a, b, c, d e e da fileira 10 são um ponto só.";

const COMO_ENVIAR = `<details class="ajuda"><summary>Como mando o programa para a placa?</summary>
  <ol><li>Clique em Copiar programa.</li><li>No Arduino, abra ${caminho("File", "New Sketch")} (Arquivo → Novo Sketch).</li><li>Apague tudo e cole.</li><li>Clique na seta, o Upload (Carregar).</li><li>Espere aparecer <samp>Hard resetting via RTS pin</samp>.</li></ol></details>`;

const desenharPrograma = (p) => `<div class="programa"><button class="principal" data-copiar="${p.programa}">Copiar programa</button>
  <details><summary>Ver o programa</summary><pre><code></code></pre></details>${p.antesDoPrograma ? "" : COMO_ENVIAR}</div>`;

function desenharPasso({ rolar = false } = {}) {
  const p = PASSOS[atual];
  const daEtapa = PASSOS.filter((x) => x.etapa === p.etapa);
  const faltando = p.energia ? fiosAte(atual).filter((id) => !marcado(id)) : [];

  $("#passo").innerHTML = `
    <p class="onde">${ETAPAS[p.etapa]}, passo ${daEtapa.indexOf(p) + 1} de ${daEtapa.length}</p>
    <h1>${p.titulo}</h1>
    ${faltando.length ? `<div class="alerta"><b>Não ligue o USB ainda.</b> Estes fios não foram marcados como prontos:<ul>${faltando.map((id) => `<li>${FIOS[id].nome}</li>`).join("")}</ul></div>` : ""}
    ${p.energia ? `<p class="aviso">Use a <b>mesma entrada USB</b> que você marcou na placa.</p>` : ""}
    ${p.programa && p.antesDoPrograma ? desenharPrograma(p) : ""}
    ${p.html}
    ${p.explorar === "desafio" ? `<p class="resposta" id="resposta" aria-live="polite">${marcado(`${p.id}:ok`) ? ACERTO : ""}</p>` : ""}
    ${p.porta ? `<div class="lista">${Object.entries(PORTAS).map(([v, t]) => `<label class="item"><input type="radio" name="porta" value="${v}" ${estado.porta === v ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>` : ""}
    ${p.ajustes ? ajustesDaPlaca() : ""}
    ${p.fios ? listaDeFios(p) : ""}
    ${p.programa && !p.antesDoPrograma ? desenharPrograma(p) : ""}
    ${p.confere ? `<h2>${p.confereTitulo || "Antes de seguir"}</h2><div class="lista">${p.confere.map((t, i) => caixa(`${p.id}:${i}`, t)).join("")}</div>` : ""}
    ${p.depois || ""}
    ${p.ajuda ? `<h2>${p.ajudaTitulo || "Não deu certo?"}</h2>${p.ajuda.map(([a, b]) => `<details class="ajuda"><summary>${a}</summary><div>${b}</div></details>`).join("")}` : ""}`;
  if (p.programa) $("#passo pre code").textContent = PROGRAMAS[p.programa];

  desenharVisual(p);
  atualizar();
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
  if (!p.fios) return atualizar();

  selecionado = null;
  desenharPasso();
  // Leva o foco ao próximo fio, para dar para seguir pelo teclado.
  const proximo = $(".fios-lista .atual input") || $(`[data-id="${e.target.dataset.id}"]`);
  proximo.focus({ preventScroll: true });
  proximo.closest(".item").scrollIntoView({ block: "nearest" });
});

// Passar o ponteiro por uma linha mostra aquele fio no desenho, sem marcar.
$("#passo").addEventListener("pointerover", (e) => {
  const p = PASSOS[atual], li = e.target.closest("[data-ver]");
  if (!li || e.pointerType === "touch" || li.dataset.ver === fioAtual(p)) return;
  selecionado = li.dataset.ver;
  document.querySelectorAll("[data-ver]").forEach((x) => x.classList.toggle("atual", x === li));
  desenharVisual(p);
});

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

// Prints abrem ampliados por cima da página.
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ampliar]");
  if (!b) return;
  $("#ampliado img").src = b.dataset.ampliar;
  $("#ampliado img").alt = b.querySelector("img").alt;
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
