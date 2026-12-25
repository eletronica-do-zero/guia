const ETAPAS = ["Protoboard", "Cérebro", "Encaixe", "Voz", "Solda", "Ouvido", "Rosto", "Robô"];

// Enquadramentos do desenho: [x, y, largura, altura]
const FOCO = {
  topo: [-1, -3, 23.5, 31],
  energia: [8, -3, 15, 28],
  amp: [-10, -2, 33, 56],
  mic: [1, -2, 22, 37],
  tela: [10, -3, 31, 25],
  robo: [-10, -3, 52, 57],
};

const SEM_USB = "O cabo USB está fora do ESP32";

// Largura e altura de cada print. A página reserva o espaço antes de a imagem chegar e a moldura fica do tamanho dela.
const PRINTS = {
  "1-placa": [788, 400], "2-porta": [384, 372], "3-usb-cdc": [482, 92], "4-flash-size": [640, 150], "5-psram": [640, 120],
  "6-novo-sketch": [340, 130], "9-baud": [450, 253], "10-gerenciador-placas": [536, 886], "11-gerenciador-bibliotecas": [536, 968],
  "12-janela": [1440, 810], "13-programa-colado": [1440, 810], "14-not-connected": [1344, 124], "15-seta": [900, 420], "16-lupa": [900, 420],
};

// Print que abre ampliado ao clicar.
const print = (nome, alt) => {
  const [l, a] = PRINTS[nome];
  return `<button type="button" class="print" style="--l:${l};--a:${a}"><img src="prints/${nome}.png" width="${l}" height="${a}" alt="${alt}"></button>`;
};

// Caminho de cliques em um menu, um quadradinho por clique.
const caminho = (...partes) => `<span class="caminho">${partes.map((x) => `<b>${x}</b>`).join("")}</span>`;

// As quatro etapas da ponta do fio do alto-falante.
const FIO_SVG = (() => {
  const capa = (x, w) => `<rect x="${x}" y="52" width="${w}" height="16" rx="4" fill="#d8322b"/>`;
  const quadro = (i, nome, desenho) => `<g transform="translate(${i * 160} 0)">${desenho}<text x="80" y="116" class="legenda">${i + 1}. ${nome}</text></g>`;
  const metal = 'fill="none" stroke="#e0a25a" stroke-linecap="round"';
  return `<svg class="fio-passos" viewBox="0 0 640 132" role="img" aria-label="Tire 1 centímetro da capa, enrole os fiapos, dobre ao meio e aperte no conector">
    ${quadro(0, "Tire a capa", capa(14, 62) + `<path d="M76 60C96 50 112 46 132 40M76 60C98 56 114 55 136 52M76 60H138M76 60C98 64 114 66 136 69M76 60C96 70 112 74 132 80" ${metal} stroke-width="2.5"/><path d="M78 26V18H136V26" fill="none" stroke="#c9cdb4" stroke-width="2"/><text x="107" y="13" class="legenda fraca" style="font-size:15px">1 cm</text>`)}
    ${quadro(1, "Enrole", capa(14, 62) + `<path d="M76 60H138" ${metal} stroke-width="8"/><path d="M84 63L90 57M96 63L102 57M108 63L114 57M120 63L126 57M130 63L135 58" stroke="#8a5a26" stroke-width="2"/>`)}
    ${quadro(2, "Dobre", capa(14, 62) + `<path d="M76 65H108C118 65 118 53 108 53H84" ${metal} stroke-width="8"/>`)}
    ${quadro(3, "Aperte", `<rect x="84" y="34" width="54" height="52" rx="4" fill="#4fae5b"/><circle cx="116" cy="60" r="13" fill="#c9ccd0"/><path d="M107 60H125" stroke="#5c6066" stroke-width="4"/>` + capa(14, 62) + `<path d="M76 60H98" ${metal} stroke-width="12"/>`)}</svg>`;
})();

const AJUDA_FIOS = ["Comece por aqui: aperte os fios", "Fio mal encaixado é o problema mais comum, e parece defeito de peça. Tire o USB, empurre cada jumper até o fundo e troque os que ficarem frouxos. Só depois desconfie da solda ou da peça."];

/*
  placa:     peças desenhadas e enquadramento
  foto:      foto da peça. "marcas" desenha círculos e nomes por cima dela
  print:     print do Arduino IDE no lugar da foto
  acoes:     o que fazer no Arduino, um print por ação. Na tela grande, o print da ação atual fica à esquerda.
             No celular, cada print fica embaixo da sua ação
  fios:      fios a ligar neste passo (a lista vem de ligacoes.js)
  confere:   itens para marcar
  materiais: lista ilustrada de itens para separar
  energia:   avisa se algum fio anterior não foi marcado
  apoio:     mostra o convite do Pix (pix.js)
  ajuda:     [problema, solução]
*/
const PASSOS = [
// ---------------------------------------------------------------- 1
{ id: "comeco", etapa: 0, titulo: "Antes de começar",
  html: `
    <p>São 8 etapas, uma peça por vez, e você testa cada uma antes de ir para a próxima. Pode parar quando quiser: o guia lembra onde você ficou, neste mesmo navegador.</p>
    <p>O robô funciona com a energia do cabo USB. Ela não dá choque. O que pode queimar são as peças, e três regras evitam isso:</p>
    <ol>
      <li><b>Tire o cabo USB antes de mexer em qualquer fio.</b></li>
      <li><b>Ligue as peças só onde o guia mandar.</b> A placa tem uma saída de energia mais forte, que pode queimar as outras peças. Mais à frente eu mostro qual é.</li>
      <li><b>Confira os fios antes de ligar o cabo.</b> O guia para e pede isso.</li>
    </ol>`,
  materiais: [
    ["esp32", "ESP32-S3"],
    ["protoboard-esp32", "Protoboard de 830 furos"],
    ["jumpers-kit", "Jumpers"],
    ["amplificador", "Amplificador"],
    ["alto-falante", "Alto-falante"],
    ["cabo-usb", "Cabo USB&#8209;C de dados"],
    ["chave-fenda", "Chave de fenda pequena"],
    ["tesoura", "Tesoura ou alicate de corte e decapagem"],
  ],
  depois: `<p class="nota">O microfone, a tela e o ferro de solda ficam para depois, a partir da etapa 5. Ainda não tem as peças? <a href="https://pecas.edu7code.com.br/#lista" target="_blank" rel="noopener">Compre aqui</a>.</p>`,
},
{ id: "furos", etapa: 0, titulo: "Os furos já vêm ligados por dentro", explorar: "livre",
  html: `
    <p>Na protoboard você junta as peças sem solda. Embaixo dos furos há tirinhas de metal. Tudo o que entra na mesma tirinha fica ligado, como se fosse um fio só.</p>
    <p><b>Toque em vários furos do desenho</b> e veja quais acendem juntos.</p>
    <ul>
      <li><b>No meio:</b> cada fileira tem um número e junta 5 furos. O vão central separa <code>a–e</code> de <code>f–j</code>.</li>
      <li><b>Nas bordas:</b> são os trilhos, que levam energia para todas as peças. Vermelho é o <b>+</b>, azul é o <b>−</b>.</li>
    </ul>
    <p>O nome de um furo é uma letra e um número. <code>j21</code> é a coluna j, na fileira 21. As letras e os números estão impressos na sua protoboard.</p>`,
},
{ id: "desafio", etapa: 0, titulo: "Teste rápido", explorar: "desafio",
  html: `<p>Imagine que um fio está no furo <code>c10</code>, marcado no desenho.</p>
    <p><b>Toque em outro furo que esteja ligado a ele.</b></p>`,
},
{ id: "jumpers", etapa: 0, titulo: "Os três tipos de jumper", visual: "jumpers",
  html: `
    <p>Jumper é um fio com a ponta pronta. Olhe a ponta:</p>
    <ul>
      <li><b>Macho:</b> tem um pino de metal. Entra no furo da protoboard.</li>
      <li><b>Fêmea:</b> tem um buraco. Encaixa em um pino.</li>
    </ul>
    <p>Você vai usar <b>macho–macho</b> em quase tudo e <b>macho–fêmea</b> só na tela. Os fios vêm grudados, como uma fita: puxe um a um.</p>
    <p class="nota">A cor não muda nada no funcionamento, só ajuda você a se achar. No guia, vermelho é + e preto é −.</p>`,
},

// ---------------------------------------------------------------- 2
{ id: "conhecer", etapa: 1, titulo: "Conheça o ESP32", foto: "esp32-pinos", alt: "ESP32-S3 na palma da mão, com os pinos 3V3, 5Vin e GND, os botões e as entradas USB marcados",
  marcas: [
    { x: 256, y: 218, r: 21, nome: "3V3: use esta", nx: 125, ny: 145, cor: "bom" },
    { x: 212, y: 543, r: 8, nome: "5Vin: não use", nx: 105, ny: 475, cor: "ruim" },
    { x: 210, y: 560, r: 8, nome: "GND", nx: 96, ny: 575, cor: "bom" },
    { x: 356, y: 372, r: 19, nome: "RST", nx: 534, ny: 334 },
    { x: 352, y: 406, r: 19, nome: "BOOT", nx: 534, ny: 435 },
    { x: 257, y: 549, r: 34 },
    { x: 334, y: 559, r: 34, nome: "Entradas USB", nx: 503, ny: 583 },
  ],
  html: `
    <p>Esta placa é o computador do robô. O nome de cada pino está escrito ao lado dele. Ache estes na sua:</p>
    <ul>
      <li><code>3V3</code>: a energia que as peças usam. Ela sai por aqui.</li>
      <li><code>GND</code>: por onde a energia volta. Toda peça precisa dos dois.</li>
      <li><code>RST</code>: o botão que reinicia a placa. <code>BOOT</code> só é usado se der erro.</li>
    </ul>
    <p class="alerta"><b>Não ligue nada no <code>5Vin</code>.</b> É a saída mais forte e pode queimar o microfone e a tela. Fica ao lado do GND, perto das entradas USB.</p>`,
  confere: ["Achei o 3V3, o GND e o 5Vin na minha placa", "A placa está sobre madeira ou papel, nunca sobre metal"],
  ajuda: [["Minha placa é diferente da foto", "A posição pode mudar de um modelo para outro. Vale sempre o nome escrito ao lado do pino, não o lugar. Este guia foi testado na ESP32-S3 N16R8 de 22 pinos por lado."]],
},
{ id: "programa-ide", etapa: 1, titulo: "Instale o Arduino IDE", visual: "logo",
  html: `
    <p>É o programa gratuito que manda instruções do computador para a placa.</p>
    <ol>
      <li>Abra <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">arduino.cc/en/software</a>.</li>
      <li>Baixe a opção do seu computador: <b>Windows, Mac ou Linux</b>. Se o site pedir uma doação, dá para pular.</li>
      <li>Instale com as opções que já vêm marcadas. Se o computador pedir permissão ou quiser instalar um driver, aceite.</li>
      <li>Abra o programa.</li>
    </ol>
    <p class="nota">Ele costuma abrir em inglês. Por isso o guia mostra primeiro o nome em inglês, com o português entre parênteses.</p>`,
  confere: ["O Arduino IDE abriu"],
  ajuda: [["Prefiro usar em português", `Dá para trocar em ${caminho("File", "Preferences", "Language")}. Os prints do guia continuam em inglês, mas os botões ficam no mesmo lugar.`]],
},
{ id: "janela", etapa: 1, titulo: "Conheça a janela do Arduino", print: "12-janela", alt: "Janela do Arduino IDE com seis partes numeradas",
  html: `
    <p>Você só vai usar estas seis partes. Compare com a sua tela:</p>
    <ol>
      <li><b>Área do programa:</b> onde você cola o que eu passar.</li>
      <li><b>Seta, Upload</b> (Carregar): manda o programa para a placa.</li>
      <li><b>Nome da placa:</b> mostra qual placa está escolhida.</li>
      <li><b>Boards Manager</b> (Gerenciador de Placas).</li>
      <li><b>Library Manager</b> (Gerenciador de Bibliotecas).</li>
      <li><b>Lupa, Serial Monitor</b> (Monitor Serial): mostra as mensagens que a placa envia.</li>
    </ol>
    <p class="nota">No alto da janela ficam os menus <b>File</b>, <b>Sketch</b> e <b>Tools</b>. No Mac, eles ficam no topo da tela. Clique em qualquer print para ampliar.</p>`,
},
{ id: "suporte", etapa: 1, titulo: "Ensine o Arduino a falar com o ESP32", print: "10-gerenciador-placas", alt: "Gerenciador de Placas com a busca esp32, a versão 3.3.12 e o botão Install marcados",
  html: `
    <p>Siga os números do print:</p>
    <ol>
      <li>Clique no <b>ícone da placa</b>, na barra da esquerda.</li>
      <li>Escreva <code>esp32</code> na busca.</li>
      <li>Ache <b>esp32 by Espressif Systems</b> e escolha a versão <b>3.3.12</b>.</li>
      <li>Clique em <b>Install</b> (Instalar) e espere. O download é grande e pode demorar.</li>
    </ol>
    <p class="alerta"><b>Aparecem dois itens parecidos.</b> O certo é o da <b>Espressif Systems</b>, não o “Arduino ESP32 Boards”.</p>
    <p class="nota">Se existir uma versão mais nova, escolha a 3.3.12 mesmo assim. Foi com ela que este robô foi testado.</p>`,
  confere: ["A versão 3.3.12 aparece como instalada (Installed)"],
  ajuda: [["O download para no meio", "Clique em Install (Instalar) de novo. Se repetir, tente em outra rede."]],
},
{ id: "porta", etapa: 1, titulo: "Conecte o cabo", foto: "esp32", alt: "ESP32-S3 na palma da mão. Com as entradas para baixo, a USB fica à esquerda e a COM à direita", porta: true,
  marcas: [
    { x: 226, y: 542, r: 46, nome: "USB", nx: 90, ny: 470 },
    { x: 325, y: 556, r: 46, nome: "COM", nx: 480, ny: 606 },
  ],
  html: `
    <p>A placa fica sozinha, sem nenhum fio.</p>
    <ol>
      <li><b>Com o cabo fora</b>, abra ${caminho("Tools", "Port")} (Ferramentas → Porta) e veja os nomes que aparecem. Pode não ter nenhum.</li>
      <li>Escolha uma das duas entradas da placa. As duas servem. Na dúvida, use a <b>COM</b>, que em algumas placas se chama <b>UART</b>.</li>
      <li>Conecte o cabo na placa e no computador.</li>
      <li>Abra ${caminho("Tools", "Port")} de novo. <b>O nome que surgiu é o da sua placa.</b> Anote.</li>
    </ol>
    <p class="nota">No Windows o nome é parecido com COM3. No Mac e no Linux ele começa com /dev. O seu pode ser diferente do meu.</p>
    <p class="aviso"><b>Marque com uma caneta a entrada que você usou</b> e use sempre a mesma até o fim do guia. Cada uma pede um ajuste diferente no Arduino, e o próximo passo mostra o certo para a sua.</p>
    <h2>Qual entrada você usou?</h2>
    <p class="nota">Se os nomes na sua placa forem diferentes dos da foto, vale o que está escrito nela.</p>`,
  ajuda: [
    ["Não surgiu nenhum nome novo", "Troque o cabo primeiro: muitos só carregam. Depois tente a outra entrada da placa e outra porta USB do computador."],
    ["Como descubro qual é a entrada?", "Olhe se há algo escrito ao lado dela, às vezes no verso da placa. No Windows, também dá para clicar com o botão direito no Iniciar, abrir o Gerenciador de Dispositivos e ver o nome em “Portas (COM e LPT)”: CH343, CH340 ou USB-SERIAL é a COM ou UART. “Dispositivo Serial USB” é a USB ou OTG."],
    ["No Windows, aparece um triângulo amarelo", "Falta o driver. Abra o Windows Update e veja as atualizações opcionais, ou use a outra entrada da placa."],
    ["No Linux, aparece erro de permissão", "Seu usuário precisa entrar no grupo que usa a porta. Em geral é o “dialout”. Depois, saia da sessão e entre de novo."],
  ],
},
{ id: "ajustes", etapa: 1, titulo: "Ajuste o menu da placa",
  html: `<p>Aqui você conta ao Arduino qual é a sua placa. São cinco escolhas no menu <b>Tools</b> (Ferramentas). O menu fecha a cada escolha: é só abrir de novo.</p>`,
  acoes: (porta) => [
    { nome: "Escolha a placa", print: "1-placa", alt: "Menu Tools, depois Board, esp32 e ESP32S3 Dev Module",
      html: `${caminho("Tools", "Board", "esp32", "ESP32S3 Dev Module")} Comece por este: as outras opções só aparecem depois dele.` },
    { nome: "Escolha a porta", print: "2-porta", alt: "Menu Tools, depois Port e COM3",
      html: `${caminho("Tools", "Port")} É o nome que surgiu no passo anterior. No print é COM3. <b>O seu pode ser outro.</b>` },
    { nome: "Ajuste a entrada do cabo", print: "3-usb-cdc", alt: "Linha USB CDC On Boot no menu Tools",
      html: `${caminho("Tools", "USB CDC On Boot", porta === "nativa" ? "Enabled" : "Disabled")} ${{
        serial: "Você usou a entrada <b>COM</b>, então fica em <b>Disabled</b>. Se já estiver assim, não mexa.",
        nativa: "Você usou a entrada <b>USB</b>, então troque para <b>Enabled</b>. No print ainda está em Disabled, que é como ele vem.",
      }[porta] || "Comece com <b>Disabled</b>, que serve para a entrada COM. Se a mensagem não aparecer no próximo passo, troque para <b>Enabled</b>, que serve para a USB."}` },
    { nome: "Ajuste a memória", print: "4-flash-size", alt: "Flash Size com a opção 16MB marcada",
      html: caminho("Tools", "Flash Size", "16MB (128Mb)") },
    { nome: "Ajuste a memória extra", print: "5-psram", alt: "PSRAM com a opção OPI PSRAM marcada",
      html: `${caminho("Tools", "PSRAM", "OPI PSRAM")} Se não achar, role o menu para baixo.` },
  ],
},
{ id: "ola", etapa: 1, titulo: "Faça o robô dizer olá", programa: "ola",
  html: `<p>Copie o programa aqui e faça o resto no Arduino, na ordem.</p>`,
  acoes: () => [
    { nome: "Abra um programa novo", print: "6-novo-sketch", alt: "Menu File com a opção New Sketch marcada",
      html: `${caminho("File", "New Sketch")} (Arquivo → Novo Sketch).` },
    { nome: "Cole o programa", print: "13-programa-colado", alt: "Arduino IDE com o programa 1 já colado",
      html: `Apague tudo o que está na área do programa e cole. Deve ficar como no print.` },
    { nome: "Mande para a placa", print: "15-seta", alt: "Botão de seta, o Upload, marcado no alto da janela, à esquerda",
      html: `Clique na <b>seta</b>, o Upload (Carregar). A primeira vez demora alguns minutos. No fim aparece <samp>Hard resetting via RTS pin</samp>. <b>Parece erro, mas é sinal de que deu certo.</b>` },
    { nome: "Abra as mensagens", print: "16-lupa", alt: "Botão da lupa, o Serial Monitor, marcado no alto da janela, à direita",
      html: `Clique na <b>lupa</b>, o Serial Monitor (Monitor Serial).` },
    { nome: "Acerte a velocidade", print: "9-baud", alt: "Lista de velocidades com 115200 baud marcada",
      html: `No painel que abrir embaixo, troque para <b>115200 baud</b>. Deve aparecer <samp>Olá mundo!</samp> várias vezes.` },
  ],
  confere: ["A mensagem apareceu"],
  ajuda: [
    ["Deu erro ao enviar", "Na placa, segure o botão BOOT, aperte e solte o RST e só então solte o BOOT. Clique na seta de novo. Quando terminar, aperte RST."],
    ["Enviou, mas não aparece nada", "Aperte RST e confira se está em 115200 baud. Se continuar vazio, volte ao passo anterior, troque o USB CDC On Boot (de Disabled para Enabled, ou o contrário) e envie de novo."],
    ["Aparecem símbolos estranhos", "A velocidade está errada. Escolha 115200 baud."],
    ["A luz colorida não acende", "Em algumas placas ela vem desligada de fábrica. Se a mensagem apareceu, está tudo certo."],
  ],
},

// ---------------------------------------------------------------- 3
{ id: "encaixar-esp", etapa: 2, titulo: "Encaixe o ESP32 na protoboard", placa: { pecas: ["esp"], foco: FOCO.topo },
  html: `
    <ol>
      <li>Deixe a protoboard em pé, com a fileira <b>1 em cima</b> e a letra <b>a à esquerda</b>.</li>
      <li>Vire o ESP32 com as entradas <b>USB para cima</b>.</li>
      <li>Apoie os pinos da esquerda na coluna <code>a</code> e os da direita na coluna <code>i</code>, começando na fileira 1.</li>
      <li>Veja se todos estão nos furos. Só então aperte, um pouco de cada lado, até encostar.</li>
    </ol>
    <p>Ele entra duro. Aperte pela borda da placa, longe da chapinha de metal.</p>`,
  confere: [SEM_USB, "A coluna j inteira está livre, à direita da placa", "O pino GND, junto ao USB, está na fileira 1", "Os dois 3V3 estão nas fileiras 21 e 22"],
  ajuda: [
    ["Não sobrou a coluna j livre", "A placa está uma coluna para o lado. Solte devagar, levantando um pouco de cada ponta, e encaixe em a e i."],
    ["Minha placa não encaixa assim", "Pare aqui. Os números dos furos deste guia são para a placa de 22 pinos por lado. Com outro modelo, siga o nome escrito em cada pino, não o número do furo."],
  ],
},
{ id: "energia", etapa: 2, titulo: "Leve energia para os trilhos", placa: { pecas: ["esp"], foco: FOCO.energia }, fios: ["energia-mais", "energia-menos"],
  html: `<p>Com dois fios, os trilhos da direita viram a tomada de todas as outras peças. Use jumpers <b>macho–macho</b>.</p>
    <p class="nota">Os furos dos trilhos não têm número. Qualquer furo da cor certa serve, desde que fique na <b>metade de cima</b>. Em algumas protoboards o trilho é cortado no meio, e a parte de baixo fica sem energia.</p>`,
  ajuda: [["Como sei que é o furo certo?", "Conte pela fileira impressa na protoboard e confirme pelo nome do pino ao lado: j21 fica ao lado de 3V3 e j1 fica ao lado de GND."]],
},
{ id: "energia-teste", etapa: 2, titulo: "Veja se ele continua vivo", placa: { pecas: ["esp"], foco: FOCO.topo }, energia: true,
  html: `
    <p>Conecte o USB e abra o Serial Monitor (Monitor Serial), o botão da lupa. O robô deve continuar dizendo <samp>Olá mundo!</samp></p>`,
  confere: ["A mensagem continua aparecendo", "Nada esquentou"],
  ajuda: [
    ["Aparece “Not connected”", `${print("14-not-connected", "Serial Monitor com o aviso amarelo Not connected")} O cabo pode estar na outra entrada USB da placa. Troque de entrada. Se continuar, escolha a porta em ${caminho("Tools", "Port")} (Ferramentas → Porta).`],
    ["A mensagem sumiu ou algo esquentou", "Tire o USB na hora. O mais provável é o + e o − estarem se tocando. Confira os dois fios e tente de novo."],
    ["Tenho um multímetro. Como confiro?", "Use tensão contínua (V com um traço), a ponta vermelha no trilho + e a preta no trilho −. Deve dar perto de 3,3 V."],
  ],
},

// ---------------------------------------------------------------- 4
{ id: "falante", etapa: 3, titulo: "Prepare os fios do alto-falante", foto: "alto-falante", alt: "Alto-falante retangular com um fio vermelho e um preto",
  html: `
    <p class="aviso"><b>Faça este passo sem pressa.</b> Os fios são muito fininhos, e aqui nasce a maioria dos problemas de som baixo.</p>
    <ol>
      <li>Corte o conector branco com uma tesoura ou um alicate de corte. Deixe o fio o mais comprido possível.</li>
      <li>Separe os dois fios e tire <b>1 cm</b> da capa de cada um. Se tiver um alicate de decapagem para fios finos, use a abertura que corta só a capa.</li>
      <li>Enrole bem os fiapos de metal com os dedos, até virarem um fio só.</li>
      <li>Dobre essa ponta ao meio, para ela ficar mais grossa.</li>
    </ol>
    ${FIO_SVG}`,
  confere: ["As duas pontas estão enroladas e dobradas", "Nenhum fiapo ficou solto"],
  ajuda: [["O fio arrebentou", "Acontece, ele é bem fino. Corte só a capa, girando a lâmina de leve, e puxe. Como o fio ficou comprido, dá para tentar de novo."]],
},
{ id: "falante-prender", etapa: 3, titulo: "Prenda no amplificador", foto: "amplificador", alt: "Amplificador roxo com conector verde de dois parafusos",
  html: `
    <ol>
      <li>Afrouxe os dois parafusos do conector verde.</li>
      <li>Enfie o fio <b>vermelho no +</b> e o <b>preto no −</b>. O parafuso tem que apertar o metal, não a capa.</li>
      <li>Aperte os dois parafusos.</li>
      <li>Puxe cada fio de leve. Se sair, faça de novo.</li>
    </ol>`,
  confere: ["Os dois fios estão firmes", "O metal de um fio não encosta no do outro"],
},
{ id: "encaixar-amp", etapa: 3, titulo: "Encaixe o amplificador", placa: { pecas: ["esp", "amp"], foco: FOCO.amp },
  html: `
    <p>O som que sai do ESP32 é fraco. O amplificador dá força para o alto-falante tocar.</p>
    <p>Encaixe os 7 pinos na coluna <code>a</code>, da fileira <b>36 à 42</b>. O conector verde fica para fora, à esquerda.</p>`,
  confere: [SEM_USB, "O pino Vin está na fileira 36", "O pino LRC está na fileira 42"],
},
{ id: "fios-amp", etapa: 3, titulo: "Ligue o amplificador", placa: { pecas: ["esp", "amp"], foco: FOCO.amp }, fios: ["amp-vin", "amp-gnd", "amp-sd", "amp-din", "amp-bclk", "amp-lrc"],
  html: `<p>São seis fios, todos <b>macho–macho</b>. Empurre cada um até o fundo. O pino <code>GAIN</code> fica vazio.</p>`,
},
{ id: "voz", etapa: 3, titulo: "Ouça o robô pela primeira vez", placa: { pecas: ["esp", "amp"], foco: FOCO.amp }, energia: true, programa: "voz",
  html: `
    <p>Conecte o USB, copie o programa e mande para a placa.</p>
    <p>Você deve ouvir <b>quatro notas subindo</b>, uma pausa, e tudo de novo.</p>
    <p class="nota"><b>O som começa baixo de propósito.</b> Para aumentar, ache no programa a linha <code>const int VOLUME = 3000;</code>, troque 3000 por 6000 e envie de novo. Suba aos poucos e pare se começar a chiar.</p>`,
  confere: ["Ouvi as quatro notas"],
  ajuda: [
    AJUDA_FIOS,
    ["Silêncio total", "Tire o USB e confira DIN, BCLK e LRC: é fácil trocar dois deles. Depois veja se os fios do alto-falante estão presos pelo metal, não pela capa."],
    ["Quase sem som, mesmo com o volume maior", "Refaça as pontas do alto-falante: enrole, dobre e aperte. Depois veja se os três fios do amplificador que vão aos trilhos estão na metade de cima, perto dos fios do ESP32."],
    ["Só chiado ou estalos", "Veja se BCLK e LRC não estão trocados."],
    ["O ESP32 fica reiniciando", "O som pode estar puxando energia demais. Diminua o VOLUME e ligue o cabo direto no computador, sem adaptador no meio."],
  ],
},

// ---------------------------------------------------------------- 5
{ id: "solda-preparo", etapa: 4, titulo: "Prepare a bancada de solda", foto: "microfone", alt: "Microfone e a barra de seis pinos ainda solta",
  html: `
    <p>O microfone e a tela vêm com os pinos soltos. Soldar é derreter um metal, o estanho, que cola o pino na placa e deixa a energia passar.</p>
    <p>Só encaixar o pino no furo não basta: ele fica falhando.</p>
    <p>Você vai soldar o microfone, testar, e só depois soldar a tela.</p>
    <p class="nota">Não quer soldar? Uma assistência de eletrônicos pode fazer para você: são 6 pinos no microfone e 10 na tela.</p>`,
  confereTitulo: "Você vai precisar de",
  confere: ["Ferro de solda de ponta fina", "Estanho fino, de 0,5 a 1 mm, do tipo que já vem com fluxo por dentro", "Suporte para o ferro e esponja úmida, sem pingar", "Óculos e janela aberta"],
  depois: `<p class="alerta"><b>A ponta passa de 300 °C.</b> Segure só pelo cabo, devolva sempre ao suporte, não respire a fumaça e lave as mãos no fim.</p>
    <h2>Ajuda muito ter</h2>
    <ul>
      <li><b>Fluxo pastoso para eletrônica:</b> limpa o metal, e a solda corre fácil. Não use pasta de encanador, que é ácida e estraga a placa.</li>
      <li><b>Malha dessoldadora:</b> uma fita de cobre que puxa a solda que ficou sobrando.</li>
    </ul>`,
},
{ id: "solda-gesto", etapa: 4, titulo: "Aprenda o gesto", visual: "solda",
  html: `
    <p>Ajuste o ferro para uns <b>350 °C</b> e espere esquentar. Limpe a ponta na esponja e derreta um pouquinho de estanho nela: ela deve ficar prateada. Para cada pino:</p>
    <ol>
      <li>Encoste a ponta <b>no pino e no anel dourado ao mesmo tempo</b>. Conte 2 segundos.</li>
      <li>Encoste o estanho <b>no encontro dos dois</b>, não no ferro. Bastam 2 ou 3 mm.</li>
      <li>Tire o estanho. Depois tire o ferro.</li>
      <li>Espere esfriar sem mexer.</li>
    </ol>
    <p>Compare com o desenho. Se puder, treine antes em uma sobra de pinos.</p>`,
  ajuda: [
    ["O estanho não derrete", "Encoste o estanho direto na ponta do ferro. Se não derreter, o problema é o ferro: ele ainda está esquentando, está em °F em vez de °C ou a ponta está preta e suja. Limpe na esponja, passe um pouco de fluxo e cubra a ponta com estanho novo."],
    ["Derrete no ferro, mas não no pino", "Falta calor no pino. Deixe uma gotinha de estanho na ponta do ferro e encoste no pino e no anel ao mesmo tempo. A gotinha ajuda o calor a passar."],
  ],
},
{ id: "solda-mic", etapa: 4, titulo: "Solde o microfone", foto: "microfone", alt: "Microfone com os seis furos de solda e o furinho do centro marcados",
  marcas: [
    { x: 221, y: 116, r: 17, cor: "bom" }, { x: 206, y: 153, r: 17, cor: "bom" },
    { x: 193, y: 190, r: 17, cor: "bom", nome: "Solde os 6 furos", nx: 118, ny: 262 },
    { x: 341, y: 162, r: 17, cor: "bom" }, { x: 327, y: 200, r: 17, cor: "bom" }, { x: 313, y: 237, r: 17, cor: "bom" },
    { x: 265, y: 178, r: 16, cor: "ruim", nome: "Não tampe este furo", nx: 420, ny: 40 },
    { x: 373, y: 172, r: 12, nome: "Borda: sem solda", nx: 520, ny: 150 },
  ],
  html: `
    <ol>
      <li>Quebre a barra amarela ao meio: ficam <b>duas de 3 pinos</b>.</li>
      <li>Com o cabo USB desconectado, use a mesma protoboard. Encaixe as duas barras com o lado comprido para baixo, nas fileiras <b>29 a 31</b>. Uma vai na coluna <code>e</code> e a outra na <code>f</code>.</li>
      <li>Apoie o microfone por cima, com os <b>nomes virados para você</b>.</li>
      <li>Solde <b>um pino do canto</b> e veja se a placa ficou reta. Se não ficou, aqueça e ajuste.</li>
      <li>Solde os outros cinco, com uma pausa de alguns segundos entre eles.</li>
    </ol>
    <p class="alerta"><b>Não deixe nada entrar no furinho do centro.</b> É por ali que ele escuta. Se usar fluxo, só um pontinho, longe dele.</p>`,
  confere: ["Os 6 pinos têm solda brilhante em forma de cone", "Nenhuma solda encosta na vizinha", "O furinho do centro está limpo"],
  ajuda: [
    ["Dois pinos ficaram unidos", "Limpe a ponta do ferro, encoste entre os dois e arraste para fora. O excesso vem junto."],
    ["Foi solda demais", "Ponha um pouco de fluxo e coloque a malha em cima da solda. Encoste o ferro sobre a malha por 2 a 3 segundos e tire os dois juntos. Corte a parte usada e repita se precisar. Não esfregue, para não arrancar o anel."],
    ["Sobrou uma camada fina de solda", "Pode deixar. Só precisa sair se tampar um furo ou unir dois pinos."],
    ["O anel dourado ficou prateado", "É normal: a solda grudou nele. Só é defeito se o anel levantou ou soltou, ou se a placa ficou marrom ou preta."],
    ["Caiu solda na borda de cobre", "Sozinha, ela não estraga nada, desde que não encoste nos furos dos pinos. Não precisa tirar."],
  ],
  depois: `<p class="nota">Agora você vai testar o microfone. Se uma solda estiver ruim, dá para refazer antes de passar para a tela. Desligue o ferro e deixe no suporte.</p>`,
},

// ---------------------------------------------------------------- 6
{ id: "encaixar-mic", etapa: 5, titulo: "Encaixe o microfone", placa: { pecas: ["esp", "mic"], foco: FOCO.mic },
  html: `
    <p>Se você tirou o microfone depois de soldar, encaixe de novo sobre o vão central, nas fileiras <b>29 a 31</b>. Se ele já está ali, confira a posição.</p>
    <p>Deixe os nomes virados para cima, com <code>L/R</code>, <code>WS</code> e <code>SCK</code> à <b>esquerda</b>.</p>`,
  confere: [SEM_USB, "L/R está no furo e29", "GND está no furo f29"],
},
{ id: "fios-mic", etapa: 5, titulo: "Ligue o microfone", placa: { pecas: ["esp", "mic"], foco: FOCO.mic }, fios: ["mic-gnd", "mic-vdd", "mic-sd", "mic-lr", "mic-ws", "mic-sck"],
  html: `<p>São seis fios, todos <b>macho–macho</b>. Dois deles vão no trilho azul: o <code>GND</code> e o <code>L/R</code>.</p>`,
},
{ id: "ouvido", etapa: 5, titulo: "Brinque de papagaio", placa: { pecas: ["esp", "amp", "mic"], foco: FOCO.amp }, energia: true, programa: "ouvido",
  html: `
    <p>Agora o robô repete o que você fala. O amplificador e o alto-falante continuam ligados: ele usa os dois.</p>
    <ol>
      <li>Conecte o USB, copie o programa e mande para a placa.</li>
      <li>Abra o Serial Monitor (Monitor Serial), em <b>115200 baud</b>.</li>
      <li>Depois do <b>bip</b>, fale perto do microfone por 3 segundos.</li>
      <li>Ouça a repetição. Ele recomeça sozinho.</li>
    </ol>
    <p>Enquanto ele escuta, a fila de <samp>#####</samp> na tela do computador cresce com a sua voz.</p>`,
  confere: ["As barras se mexem quando eu falo", "Ouvi minha voz repetida no alto-falante"],
  ajuda: [
    AJUDA_FIOS,
    ["O número fica sempre em 0", "Confira SD no furo j17 e L/R no trilho azul. Depois confira VDD e GND."],
    ["O número é enorme e não muda", "Confira WS em j19 e SCK em j18: podem estar trocados. Se estiverem certos, refaça a solda do pino SD."],
    ["As barras se mexem, mas não ouço nada", "O problema está no som, não no microfone. Confira os fios do amplificador, como na etapa Voz."],
    ["A repetição sai baixa", "No programa, troque o GANHO de 4 para 8 e envie de novo."],
    ["A repetição sai chiando ou estourada", "No programa, troque o GANHO para 2 e fale a um palmo do microfone."],
    ["O ESP32 fica reiniciando", "O som pode estar puxando energia demais. Diminua o GANHO e ligue o cabo direto no computador, sem adaptador no meio."],
  ],
},

// ---------------------------------------------------------------- 7
{ id: "vem-o-rosto", etapa: 6, titulo: "Ele já fala e escuta. Falta o rosto!", foto: "rosto", olhos: true, alt: "Tela redonda do robô na mão, com dois olhos desenhados por cima",
  html: `
    <p>Você já montou metade do robô. Para os olhos acenderem, faltam quatro passos:</p>
    <ol>
      <li>Soldar os 10 pinos da tela.</li>
      <li>Ligar 8 fios.</li>
      <li>Instalar o que a tela precisa no Arduino.</li>
      <li>Mandar o programa dos olhos.</li>
    </ol>`,
},
{ id: "solda-tela", etapa: 6, titulo: "Solde a tela", foto: "tela", alt: "Verso da tela com os nomes dos dez pinos",
  html: `
    <p>Ligue o ferro de novo. O gesto é o mesmo do microfone.</p>
    <ol>
      <li>Enfie o lado <b>curto</b> da barra preta de 10 pinos por trás da tela. Os pinos compridos apontam para trás.</li>
      <li>Vire a frente da tela para cima, sobre um pano, e mantenha a barra reta.</li>
      <li>Solde <b>só o primeiro pino</b>, pela frente, e veja se ficou reto. Se entortou, aqueça e ajuste.</li>
      <li>Solde os outros nove.</li>
    </ol>
    <p class="alerta"><b>Cuidado com o vidro e com a fita marrom</b> logo acima dos pinos. O ferro não pode encostar neles.</p>`,
  confere: ["Os 10 pinos estão soldados", "GND e VCC, que são vizinhos, não se encostam", "O ferro está desligado e no suporte"],
  ajuda: [["Dois pinos ficaram unidos ou foi solda demais", "Faça como no microfone: arraste o excesso com a ponta limpa do ferro, ou use fluxo e malha."]],
},
{ id: "fios-tela", etapa: 6, titulo: "Ligue a tela", placa: { pecas: ["esp", "tela"], foco: FOCO.tela }, fios: ["tela-gnd", "tela-vcc", "tela-scl", "tela-sda", "tela-rst", "tela-dc", "tela-cs", "tela-bl"],
  html: `
    <p>Agora use os <b>macho–fêmea</b>: a fêmea encaixa no pino da tela, o macho entra na protoboard. Os pinos <code>SDO</code> e <code>TE</code> ficam vazios.</p>
    <p class="aviso"><b>Siga o nome escrito na tela, não a posição.</b> Vista por trás, a ordem dos pinos fica invertida.</p>`,
  ajuda: [["Para que serve o fio BL?", "Ele deixa o programa controlar a luz da tela, para o robô “dormir”, por exemplo. Sem ele a tela também acende, mas a luz fica sempre ligada."]],
},
{ id: "bibliotecas", etapa: 6, titulo: "Instale o que a tela precisa", print: "11-gerenciador-bibliotecas", alt: "Gerenciador de Bibliotecas com a busca, a versão 1.6.9 e o botão Install marcados",
  html: `
    <p>Bibliotecas são programas prontos, feitos por outras pessoas. A tela usa duas.</p>
    <h2>Primeira: siga os números do print</h2>
    <ol>
      <li>Clique no <b>ícone de livros</b>, na barra da esquerda.</li>
      <li>Escreva <code>GFX Library for Arduino</code> na busca.</li>
      <li>Ache o item com esse mesmo nome, <b>by Moon On Our Nation</b>, e escolha a versão <b>1.6.9</b>.</li>
      <li>Clique em <b>Install</b> (Instalar).</li>
    </ol>
    <h2>Segunda: baixe e adicione</h2>
    <ol>
      <li><a href="https://github.com/MaliosDark/Arduino_GC9B72/archive/e8ad9e65b921c70c95a6b2393deb5b58f0b8865c.zip">Baixe este arquivo ZIP</a>. Não precisa abrir.</li>
      <li>No Arduino, abra ${caminho("Sketch", "Include Library", "Add .ZIP Library")} (Sketch → Incluir Biblioteca → Adicionar biblioteca .ZIP).</li>
      <li>Escolha o arquivo que você baixou. O nome começa com <code>Arduino_GC9B72</code>.</li>
    </ol>`,
  confere: ["Instalei a GFX Library for Arduino, versão 1.6.9", "Adicionei o arquivo ZIP"],
  ajuda: [
    ["Minha tela é outra", "Este guia é para a tela redonda de 2,1″ com o chip GC9B72. O nome do chip vem escrito no verso. Com outro chip, o programa dos olhos não funciona sem mudanças."],
    ["No Mac, o ZIP virou uma pasta", "O navegador abriu o arquivo sozinho. Clique com o botão direito na pasta, escolha Comprimir e use o ZIP que aparecer."],
  ],
},
{ id: "rosto", etapa: 6, titulo: "Acenda os olhos", placa: { pecas: ["esp", "tela"], foco: FOCO.tela, acesa: true }, energia: true, programa: "rosto",
  html: `
    <p class="alerta"><b>Antes de conectar o USB, confira:</b> VCC no trilho vermelho, GND no azul. Trocar os dois pode queimar a tela.</p>
    <p>Conecte o USB, copie o programa e mande para a placa. A tela fica vermelha, verde e azul. Então os olhos aparecem e piscam.</p>`,
  confere: ["Os olhos acenderam"],
  ajuda: [
    AJUDA_FIOS,
    ["Tela totalmente apagada", "Confira primeiro o VCC no trilho vermelho e o GND no azul. Depois, o fio BL no furo j3."],
    ["Acende, mas fica branca ou com chuvisco", "Confira SCL, SDA, DC, CS e RST. Se os fios estão certos, troque 20000000 por 8000000 no programa e envie de novo."],
    ["O fundo está claro e os olhos escuros", "As cores estão invertidas. Na linha que tem “new Arduino_GC9B72”, troque false por true."],
    ["Erro com Arduino_GFX ou GC9B72 ao enviar", "Confira se as duas bibliotecas estão instaladas e se as versões são esp32 3.3.12 e GFX Library 1.6.9."],
    ["O alto-falante faz um barulho estranho", "Este programa não usa o som. Se incomodar, tire o USB, solte o fio Vin do amplificador e ponha de volta antes da próxima etapa."],
  ],
},

// ---------------------------------------------------------------- 8
{ id: "robo", etapa: 7, titulo: "Junte tudo", placa: { pecas: ["esp", "amp", "mic", "tela"], foco: FOCO.robo, acesa: true }, energia: true, programa: "robo",
  html: `
    <p>Nenhum fio novo aqui. Só falta o programa que faz as peças trabalharem juntas.</p>
    <ol>
      <li>Conecte o USB, copie o programa e mande para a placa.</li>
      <li>Fique em silêncio por alguns segundos, até os olhos abrirem e ele apitar.</li>
      <li><b>Bata palmas.</b> Ele arregala os olhos e responde.</li>
    </ol>`,
  confere: ["Ele acordou e reagiu ao som"],
  ajuda: [
    AJUDA_FIOS,
    ["Ele se assusta sozinho", "No programa, troque o SUSTO de 300 para 800 e envie de novo."],
    ["Ele não reage", "No programa, troque o SUSTO para 100, envie de novo e bata palmas mais perto."],
    ["Reinicia quando apita", "Diminua o VOLUME no programa e ligue o cabo direto no computador, sem adaptador no meio."],
  ],
},
{ id: "fim", etapa: 7, titulo: "Seu robô está vivo!", apoio: true, placa: { pecas: ["esp", "amp", "mic", "tela"], foco: FOCO.robo, acesa: true },
  html: `
    <p>Rosto, ouvido e voz funcionam, e foi você que montou. Grave um vídeo dele e me marque no Instagram: <a href="https://www.instagram.com/edu7.code/" target="_blank" rel="noopener">@edu7.code</a>.</p>
    <p>A próxima fase é ligar o robô ao Wi-Fi e a uma IA, para ele entender o que você fala e responder. Quando ela sair, eu aviso por e-mail quem está na lista.</p>`,
  ajudaTitulo: "Dúvidas comuns",
  ajuda: [
    ["Posso ligar na tomada, sem o computador?", "Sim. O programa fica gravado na placa. Use um carregador de celular USB. Se a placa não ligar com um cabo USB-C dos dois lados, use um com a ponta USB comum, a retangular."],
    ["Minha tomada é 220 V. Tem problema?", "Olhe o que está escrito no carregador. Se disser “Input: 100-240V”, ele funciona em 110 V e em 220 V."],
    ["Quero ir adiante sozinho", `O <a href="https://github.com/78/xiaozhi-esp32" target="_blank" rel="noopener">XiaoZhi</a> é um projeto aberto que dá conversa a robôs como este. Os pinos do microfone e do amplificador são os mesmos, mas a tela ainda precisa de adaptação. Já é um passo avançado.`],
  ],
},
];
