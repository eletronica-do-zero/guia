/* Desenho da protoboard. Uma unidade = a distância entre dois furos. */
const COLUNA_X = { a: 5, b: 6, c: 7, d: 8, e: 9, f: 12, g: 13, h: 14, i: 15, j: 16 };
const TRILHO_X = { "e-": 1, "e+": 2, "-": 19, "+": 20 };
const TELA_X = 28.1, TELA_PASSO = 1.2, TELA_Y = 18;

const temFuroNoTrilho = (r) => r >= 3 && r <= 61 && (r - 3) % 6 < 5;

function posicao(ponto) {
  if (ponto.startsWith("T:")) return { x: TELA_X + TELA_PINOS.indexOf(ponto.slice(2)) * TELA_PASSO, y: TELA_Y };
  const [, coluna, r] = ponto.match(/^(e[+-]|[+-]|[a-j])(\d+)$/);
  return { x: COLUNA_X[coluna] ?? TRILHO_X[coluna], y: +r };
}

// Todos os furos unidos por dentro da protoboard ao furo dado.
function furosUnidos(ponto) {
  const [, coluna, r] = ponto.match(/^(e[+-]|[+-]|[a-j])(\d+)$/);
  if (coluna in TRILHO_X) {
    return Array.from({ length: 63 }, (_, i) => i + 1).filter(temFuroNoTrilho).map((n) => coluna + n);
  }
  const grupo = "abcde".includes(coluna) ? "abcde" : "fghij";
  return [...grupo].map((c) => c + r);
}

const texto = (x, y, t, extra = "") => `<text x="${x}" y="${y}" ${extra}>${t}</text>`;

function desenharBase() {
  const furos = [];
  const furo = (p) => { const { x, y } = posicao(p); furos.push(`<rect class="furo" data-furo="${p}" x="${x - 0.5}" y="${y - 0.5}" width="1" height="1"/><rect class="buraco" x="${x - 0.2}" y="${y - 0.2}" width=".4" height=".4" rx=".05"/>`); };
  for (let r = 1; r <= 63; r++) {
    for (const c in COLUNA_X) furo(c + r);
    if (temFuroNoTrilho(r)) for (const t in TRILHO_X) furo(t + r);
  }
  let letras = "", numeros = "";
  for (const c in COLUNA_X) letras += texto(COLUNA_X[c], -0.25, c) + texto(COLUNA_X[c], 64.75, c);
  for (let r = 1; r <= 63; r++) if (r === 1 || r % 5 === 0) numeros += texto(4, r + 0.25, r) + texto(17, r + 0.25, r);
  const linha = (x, cor) => `<line x1="${x}" x2="${x}" y1="2" y2="62" stroke="${cor}" stroke-width=".12"/>`;
  return `
    <rect x="-.4" y="-1.4" width="21.8" height="66.8" rx=".5" fill="#f3ece1"/>
    <rect x="10" y="-1.4" width="1" height="66.8" fill="#ddd2c3"/>
    <path d="M3.2 -1.4V65.4M17.9 -1.4V65.4" stroke="#ddd2c3" stroke-width=".1"/>
    ${linha(0.35, "#3d8fd1")}${linha(2.65, "#e0524d")}${linha(18.35, "#3d8fd1")}${linha(20.65, "#e0524d")}
    <g class="impresso">${letras}${numeros}</g>
    <g class="sinais">${texto(1, 1.6, "−", 'fill="#2c78b8"')}${texto(2, 1.6, "+", 'fill="#d23e38"')}${texto(19, 1.6, "−", 'fill="#2c78b8"')}${texto(20, 1.6, "+", 'fill="#d23e38"')}</g>
    ${furos.join("")}`;
}

const pino = (x, y) => `<circle cx="${x}" cy="${y}" r=".3" fill="#d9d3c4" stroke="#6b675d" stroke-width=".08"/>`;

const PECAS_SVG = {
  esp() {
    let s = `<rect x="4.4" y=".2" width="11.2" height="22.6" rx=".3" fill="#17181c"/>`;
    s += `<rect x="7" y="-.5" width="2.6" height="2.7" rx=".4" fill="#b9bcc2"/><rect x="10.2" y="-.5" width="2.6" height="2.7" rx=".4" fill="#b9bcc2"/>`;
    s += texto(8.3, 1.15, "USB", 'class="rotulo-escuro"') + texto(11.5, 1.15, "USB", 'class="rotulo-escuro"');
    s += `<rect x="7.1" y="15.2" width="5.8" height="10.1" fill="#0c0d10"/><rect x="7.1" y="15.2" width="5.8" height="7.6" rx=".2" fill="#b5afa3"/>`;
    s += texto(10, 19, "ESP32-S3", 'class="rotulo-escuro grande"') + texto(10, 24.4, "antena", 'class="rotulo-claro"');
    ESP_DIREITA.forEach((n, i) => { s += pino(15, i + 1) + texto(14.4, i + 1.24, n, 'class="rotulo-claro" style="text-anchor:end"'); });
    ESP_ESQUERDA.forEach((n, i) => { s += pino(5, i + 1) + texto(5.55, i + 1.24, n, 'class="rotulo-claro" style="text-anchor:start"'); });
    return s;
  },
  amp() {
    const y = AMP_FILEIRA;
    let s = `<rect x="-2.4" y="${y - 0.7}" width="8" height="7.4" rx=".4" fill="#5b2c83"/>`;
    s += `<rect x="-3.6" y="${y + 1}" width="2.6" height="4" rx=".2" fill="#4fae5b"/><circle cx="-2.3" cy="${y + 2}" r=".6" fill="#c9ccd0"/><circle cx="-2.3" cy="${y + 4}" r=".6" fill="#c9ccd0"/>`;
    s += texto(-0.3, y + 2.3, "+", 'class="rotulo-claro grande"') + texto(-0.3, y + 4.4, "−", 'class="rotulo-claro grande"');
    AMP_PINOS.forEach((n, i) => { s += pino(5, y + i) + texto(4.4, y + i + 0.24, n, 'class="rotulo-claro" style="text-anchor:end"'); });
    // alto-falante
    s += `<path d="M-3.4 ${y + 2}C-6 ${y + 2} -7 ${y + 5} -7 ${y + 8}" class="cabinho" stroke="#d8322b"/><path d="M-3.4 ${y + 4}C-5 ${y + 4} -6 ${y + 6} -6 ${y + 8}" class="cabinho" stroke="#26262b"/>`;
    s += `<rect x="-9" y="${y + 8}" width="5.4" height="7.6" rx=".9" fill="#f4f1ec"/><rect x="-8.3" y="${y + 8.7}" width="4" height="6.2" rx="2" fill="#1d1d22"/>`;
    return s;
  },
  mic() {
    const y = MIC_FILEIRA + 1;
    let s = `<circle cx="10.5" cy="${y}" r="2.85" fill="#1b1c20" stroke="#c9b27a" stroke-width=".2"/><circle cx="10.5" cy="${y}" r=".22" fill="#000" stroke="#c9b27a" stroke-width=".1"/>`;
    MIC_ESQUERDA.forEach((n, i) => { s += pino(9, MIC_FILEIRA + i) + texto(9.4, MIC_FILEIRA + i + 0.16, n, 'class="rotulo-mini" style="text-anchor:start"'); });
    MIC_DIREITA.forEach((n, i) => { s += pino(12, MIC_FILEIRA + i) + texto(11.6, MIC_FILEIRA + i + 0.16, n, 'class="rotulo-mini" style="text-anchor:end"'); });
    return s;
  },
  tela(acesa) {
    let s = `<circle cx="33.5" cy="8.6" r="7.6" fill="#1766a6"/><rect x="27" y="14" width="13" height="5.2" rx=".2" fill="#1766a6"/><circle cx="33.5" cy="8.6" r="7" fill="#0a0709"/>`;
    if (acesa) s += `<g class="olhinhos"><rect x="30.6" y="6.4" width="1.9" height="4.2" rx=".95"/><rect x="34.5" y="6.4" width="1.9" height="4.2" rx=".95"/></g>`;
    TELA_PINOS.forEach((n, i) => {
      const x = TELA_X + i * TELA_PASSO;
      s += pino(x, TELA_Y) + texto(x, TELA_Y - 0.65, n, 'class="rotulo-mini"');
    });
    return s;
  },
};

function caminhoDoFio(id) {
  const f = FIOS[id], a = posicao(f.de), b = posicao(f.para);
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  // Barriga perpendicular: fios vizinhos não ficam um em cima do outro.
  const folga = Math.min(d * 0.16, 3) * (dx < 0 ? -1 : 1);
  const mx = (a.x + b.x) / 2 + (dy / d) * folga, my = (a.y + b.y) / 2 - (dx / d) * folga;
  return `M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`;
}

function desenharFio(id, ativo) {
  const f = FIOS[id], a = posicao(f.de), b = posicao(f.para), d = caminhoDoFio(id), cor = CORES[f.cor];
  return `<g class="fio${ativo ? " ativo" : ""}" data-fio="${id}">
    <path d="${d}" stroke="#fff" stroke-width=".62" opacity=".75"/><path d="${d}" stroke="${cor}" stroke-width=".42"/>
    <circle cx="${a.x}" cy="${a.y}" r=".34" fill="${cor}"/><circle cx="${b.x}" cy="${b.y}" r=".34" fill="${cor}"/></g>`;
}

const nomeDoPonto = (p) => p.startsWith("T:") ? `${p.slice(2)} da tela` : /^[+-]/.test(p) ? `trilho ${p[0] === "+" ? "+" : "−"}` : p;

// A etiqueta fica à direita ou embaixo do furo, para não cobrir o nome do pino à esquerda.
function etiqueta(ponto, lugar) {
  const { x, y } = posicao(ponto), t = nomeDoPonto(ponto), w = t.length * 0.62 + 1;
  const ex = lugar === "direita" ? x + 1 : x - w / 2, ey = lugar === "direita" ? y : y + 1.8;
  return `<circle class="alvo" cx="${x}" cy="${y}" r=".75"/>
    <rect x="${ex}" y="${ey - 0.8}" width="${w}" height="1.6" rx=".2" fill="#082e30"/>${texto(ex + w / 2, ey + 0.38, t, 'class="etiqueta"')}`;
}

class Placa {
  constructor(svg) {
    this.svg = svg;
    svg.innerHTML = `<g>${desenharBase()}</g><g class="unidos"></g><g class="pecas"></g><g class="fios"></g><g class="marcas"></g>`;
    this.foco = null;
  }
  camada(n) { return this.svg.querySelector("." + n); }

  mostrar({ pecas = [], acesa = false, fios = [], ativo = null, foco }) {
    this.camada("pecas").innerHTML = pecas.map((p) => `<g class="peca-${p}">${PECAS_SVG[p](acesa)}</g>`).join("");
    this.camada("fios").innerHTML = fios.filter((f) => f !== ativo).map((f) => desenharFio(f)).join("") + (ativo ? desenharFio(ativo, true) : "");
    this.camada("unidos").innerHTML = "";
    let marcas = "";
    if (ativo) {
      const f = FIOS[ativo], a = posicao(f.de), b = posicao(f.para);
      const direita = a.x <= b.x;
      marcas = etiqueta(f.de, "baixo") + etiqueta(f.para, direita ? "direita" : "baixo");
    }
    this.camada("marcas").innerHTML = marcas;
    this.svg.classList.toggle("com-ativo", !!ativo);
    this.focar(foco);
  }

  unir(ponto) {
    const lista = furosUnidos(ponto);
    const a = posicao(lista[0]), b = posicao(lista.at(-1));
    this.camada("unidos").innerHTML = `<rect x="${a.x - 0.45}" y="${a.y - 0.45}" width="${b.x - a.x + 0.9}" height="${b.y - a.y + 0.9}" rx=".3"/>`;
    const p = posicao(ponto);
    this.camada("marcas").innerHTML = `<circle class="alvo" cx="${p.x}" cy="${p.y}" r=".75"/>`;
    return lista;
  }

  focar(foco) {
    const de = this.foco || foco, inicio = performance.now();
    this.foco = foco;
    cancelAnimationFrame(this.quadro);
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;
    const passo = (agora) => {
      const t = parado ? 1 : Math.min(Math.max((agora - inicio) / 450, 0), 1), k = 1 - (1 - t) ** 3;
      this.svg.setAttribute("viewBox", foco.map((v, i) => (de[i] + (v - de[i]) * k).toFixed(3)).join(" "));
      if (t < 1) this.quadro = requestAnimationFrame(passo);
    };
    passo(inicio);
  }
}
