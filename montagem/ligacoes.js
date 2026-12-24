/*
  Mapa das ligações. É a única fonte: o desenho, a lista de fios e o teste leem daqui.
  Furos: "j21" = coluna j, fileira 21. "+21" e "-3" = trilhos da direita.
  Nos trilhos o número só posiciona o fio no desenho: a protoboard não numera esses furos.
  Todos os fios de trilho ficam na metade de cima, porque há protoboards com o trilho cortado no meio.
  "T:VCC" = pino da tela, que fica fora da protoboard.
*/
const ESP_DIREITA = ["GND", "5Vin", "14", "13", "12", "11", "10", "9", "46", "3", "8", "18", "17", "16", "15", "7", "6", "5", "4", "RST", "3V3", "3V3"];
const ESP_ESQUERDA = ["GND", "GND", "19", "20", "21", "47", "48", "45", "0", "35", "36", "37", "38", "39", "40", "41", "42", "2", "1", "RX", "TX", "GND"];
const AMP_PINOS = ["Vin", "GND", "SD", "GAIN", "DIN", "BCLK", "LRC"];
const AMP_FILEIRA = 36;
const MIC_FILEIRA = 29;
const MIC_ESQUERDA = ["L/R", "WS", "SCK"];
const MIC_DIREITA = ["GND", "VDD", "SD"];
const TELA_PINOS = ["GND", "VCC", "SCL", "SDA", "RST", "DC", "CS", "BL", "SDO", "TE"];

const CORES = {
  vermelho: "#d8322b", preto: "#26262b", amarelo: "#e8b40c", verde: "#2f9a4b",
  azul: "#2f6fd0", laranja: "#ee7a1b", roxo: "#8a4bbf", marrom: "#86532c",
};

const FIOS = {
  "energia-mais":  { de: "j21", para: "+21", cor: "vermelho", nome: "3V3 do ESP32 no trilho vermelho" },
  "energia-menos": { de: "j1",  para: "-3",  cor: "preto",    nome: "GND do ESP32 no trilho azul" },

  "amp-vin":  { de: "c36", para: "+22", cor: "vermelho", nome: "Vin do amplificador no trilho vermelho" },
  "amp-gnd":  { de: "c37", para: "-4",  cor: "preto",    nome: "GND do amplificador no trilho azul" },
  "amp-sd":   { de: "c38", para: "+23", cor: "vermelho", nome: "SD do amplificador no trilho vermelho" },
  "amp-din":  { de: "c40", para: "j16", cor: "verde",    nome: "DIN do amplificador no pino 7" },
  "amp-bclk": { de: "c41", para: "j15", cor: "azul",     nome: "BCLK do amplificador no pino 15" },
  "amp-lrc":  { de: "c42", para: "j14", cor: "amarelo",  nome: "LRC do amplificador no pino 16" },

  "tela-gnd": { de: "T:GND", para: "-10", cor: "preto",    nome: "GND da tela no trilho azul" },
  "tela-vcc": { de: "T:VCC", para: "+9",  cor: "vermelho", nome: "VCC da tela no trilho vermelho" },
  "tela-scl": { de: "T:SCL", para: "j5",  cor: "amarelo",  nome: "SCL da tela no pino 12" },
  "tela-sda": { de: "T:SDA", para: "j6",  cor: "verde",    nome: "SDA da tela no pino 11" },
  "tela-rst": { de: "T:RST", para: "j11", cor: "laranja",  nome: "RST da tela no pino 8" },
  "tela-dc":  { de: "T:DC",  para: "j8",  cor: "azul",     nome: "DC da tela no pino 9" },
  "tela-cs":  { de: "T:CS",  para: "j7",  cor: "roxo",     nome: "CS da tela no pino 10" },
  "tela-bl":  { de: "T:BL",  para: "j3",  cor: "marrom",   nome: "BL da tela no pino 14" },

  "mic-gnd": { de: "i29", para: "-5",  cor: "preto",    nome: "GND do microfone no trilho azul" },
  "mic-vdd": { de: "i30", para: "+24", cor: "vermelho", nome: "VDD do microfone no trilho vermelho" },
  "mic-sd":  { de: "i31", para: "j17", cor: "laranja",  nome: "SD do microfone no pino 6" },
  "mic-lr":  { de: "b29", para: "-6",  cor: "preto",    nome: "L/R do microfone no trilho azul" },
  "mic-ws":  { de: "b30", para: "j19", cor: "roxo",     nome: "WS do microfone no pino 4" },
  "mic-sck": { de: "b31", para: "j18", cor: "marrom",   nome: "SCK do microfone no pino 5" },
};
