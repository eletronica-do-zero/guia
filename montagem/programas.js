const PROGRAMAS = {
ola: `// Programa 1: o ESP32 diz olá.

void setup() {
  Serial.begin(115200);          // abre a conversa com o computador
}

void loop() {
  Serial.println("Olá mundo!");

  rgbLedWrite(48, 40, 0, 0);     // luz vermelha, fraca
  delay(500);
  rgbLedWrite(48, 0, 40, 0);     // verde
  delay(500);
  rgbLedWrite(48, 0, 0, 40);     // azul
  delay(500);
}
`,

voz: `// Programa 2: o robô toca quatro notas.
#include <ESP_I2S.h>

const int PINO_DIN  = 7;
const int PINO_BCLK = 15;
const int PINO_LRC  = 16;

const int TAXA   = 16000;        // amostras de som por segundo
const int VOLUME = 3000;         // comece baixo. O máximo é 32767

I2SClass som;

void tocar(float frequencia, int duracao) {
  int total = TAXA / 1000 * duracao;
  for (int i = 0; i < total; i++) {
    // sobe e desce suave, para a nota não estalar
    float suave = min(1.0f, min(i, total - i) / 200.0f);
    int16_t onda = sinf(2 * PI * frequencia * i / TAXA) * VOLUME * suave;
    int16_t amostra[2] = { onda, onda };
    som.write(amostra, sizeof(amostra));
  }
}

void setup() {
  Serial.begin(115200);
  som.setPins(PINO_BCLK, PINO_LRC, PINO_DIN);
  if (!som.begin(I2S_MODE_STD, TAXA, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO)) {
    Serial.println("O som nao iniciou.");
    while (true) delay(1000);
  }
}

void loop() {
  Serial.println("Tocando...");
  tocar(523, 180);
  tocar(659, 180);
  tocar(784, 180);
  tocar(1047, 320);
  tocar(0, 2000);                // frequência zero = silêncio
}
`,

rosto: `// Programa 4: os olhos acendem e piscam.
#include <Arduino_GFX_Library.h>
#include <Arduino_GC9B72.h>

const int TELA_SCL = 12;
const int TELA_SDA = 11;
const int TELA_RST = 8;
const int TELA_DC  = 9;
const int TELA_CS  = 10;
const int TELA_BL  = 14;

const int VOZ_DIN = 7, VOZ_BCLK = 15, VOZ_LRC = 16;

const uint16_t PRETO = RGB565(0, 0, 0);
const uint16_t LUZ   = RGB565(255, 220, 156);

Arduino_DataBus *fios = new Arduino_ESP32SPI(TELA_DC, TELA_CS, TELA_SCL, TELA_SDA, GFX_NOT_DEFINED);
Arduino_GFX *tela = new Arduino_GC9B72(fios, TELA_RST, 0, false, 360, 360);

void desenharOlhos(int altura) {
  const int largura = 64;
  const int centros[2] = { 130, 230 };
  for (int x : centros) {
    tela->fillRect(x - largura / 2, 110, largura, 140, PRETO);
    tela->fillRoundRect(x - largura / 2, 180 - altura / 2, largura, altura, min(largura, altura) / 2, LUZ);
  }
}

void piscar() {
  desenharOlhos(60);
  desenharOlhos(10);
  delay(80);
  desenharOlhos(60);
  desenharOlhos(116);
}

void setup() {
  // este programa não usa o som: deixa o amplificador quieto
  for (int pino : { VOZ_DIN, VOZ_BCLK, VOZ_LRC }) {
    pinMode(pino, OUTPUT);
    digitalWrite(pino, LOW);
  }

  pinMode(TELA_BL, OUTPUT);
  digitalWrite(TELA_BL, HIGH);   // acende a luz de fundo

  tela->begin(20000000);

  // teste rápido: vermelho, verde, azul
  tela->fillScreen(RGB565(255, 0, 0));
  delay(700);
  tela->fillScreen(RGB565(0, 255, 0));
  delay(700);
  tela->fillScreen(RGB565(0, 0, 255));
  delay(700);

  tela->fillScreen(PRETO);
  desenharOlhos(116);
}

void loop() {
  delay(2500);
  piscar();
}
`,

ouvido: `// Programa 3: o robô papagaio. Depois do bip, ele grava 3 segundos e repete o que ouviu.
#include <ESP_I2S.h>

const int MIC_WS = 4, MIC_SCK = 5, MIC_SD = 6;
const int VOZ_DIN = 7, VOZ_BCLK = 15, VOZ_LRC = 16;

const int TAXA     = 16000;      // amostras de som por segundo
const int SEGUNDOS = 3;          // quanto tempo ele grava
const int GANHO    = 4;          // volume da repetição. Se distorcer, diminua

I2SClass ouvido;
I2SClass voz;

const int AMOSTRAS = 512;
int32_t escuta[AMOSTRAS];
const int TOTAL = TAXA * SEGUNDOS;
int16_t gravacao[TOTAL];         // a memória do papagaio

// Lê um pedacinho do microfone e devolve quantas amostras chegaram.
int ouvir() {
  return ouvido.readBytes((char *)escuta, sizeof(escuta)) / sizeof(int32_t);
}

void falar(int16_t valor) {
  int16_t amostra[2] = { valor, valor };   // o mesmo som nos dois lados
  voz.write(amostra, sizeof(amostra));
}

void silencio(int duracao) {
  for (int i = 0; i < TAXA / 1000 * duracao; i++) falar(0);
}

void bip() {
  int total = TAXA / 8;          // um oitavo de segundo
  for (int i = 0; i < total; i++) {
    float suave = min(1.0f, min(i, total - i) / 200.0f);
    falar(sinf(2 * PI * 880 * i / TAXA) * 3000 * suave);
  }
  silencio(50);
}

void gravar() {
  for (int i = 0; i < 10; i++) ouvir();   // joga fora o que sobrou do bip
  int n = 0;
  while (n < TOTAL) {
    int lidas = ouvir();
    if (lidas == 0) continue;

    // O microfone nunca fica exatamente no zero: acha o meio deste pedacinho.
    int64_t soma = 0;
    for (int i = 0; i < lidas; i++) soma += escuta[i] >> 12;
    int32_t media = soma / lidas;

    // Guarda o som e mede o quanto ele se afasta do meio.
    int64_t total = 0;
    for (int i = 0; i < lidas; i++) {
      int32_t valor = escuta[i] >> 12;
      total += abs(valor - media);
      if (n < TOTAL) gravacao[n++] = constrain(valor, -32767, 32767);
    }

    int nivel = total / lidas;
    Serial.print(nivel);
    Serial.print("  ");
    for (int i = 0; i < constrain(nivel / 40, 0, 60); i++) Serial.print("#");
    Serial.println();
  }
}

void repetir() {
  int64_t soma = 0;
  for (int i = 0; i < TOTAL; i++) soma += gravacao[i];
  int media = soma / TOTAL;      // o meio da gravação inteira

  for (int i = 0; i < TOTAL; i++) falar(constrain((gravacao[i] - media) * GANHO, -32767, 32767));
  silencio(100);
}

void setup() {
  Serial.begin(115200);
  ouvido.setPins(MIC_SCK, MIC_WS, -1, MIC_SD);
  voz.setPins(VOZ_BCLK, VOZ_LRC, VOZ_DIN);

  if (!ouvido.begin(I2S_MODE_STD, TAXA, I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_MONO)) {
    Serial.println("O microfone nao iniciou.");
    while (true) delay(1000);
  }
  if (!voz.begin(I2S_MODE_STD, TAXA, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO)) {
    Serial.println("O som nao iniciou.");
    while (true) delay(1000);
  }
  for (int i = 0; i < 20; i++) ouvir();   // o microfone leva um instante para acordar
}

void loop() {
  delay(1000);
  Serial.println();
  Serial.println("Fale depois do bip...");
  bip();
  gravar();
  Serial.println("Repetindo...");
  repetir();
}
`,

robo: `// Programa 5: tudo junto. Faça um barulho e o robô se assusta e responde.
#include <ESP_I2S.h>
#include <Arduino_GFX_Library.h>
#include <Arduino_GC9B72.h>

// ---- pinos (os mesmos dos programas anteriores) ----
const int VOZ_DIN = 7, VOZ_BCLK = 15, VOZ_LRC = 16;
const int MIC_WS = 4, MIC_SCK = 5, MIC_SD = 6;
const int TELA_SCL = 12, TELA_SDA = 11, TELA_RST = 8, TELA_DC = 9, TELA_CS = 10, TELA_BL = 14;

// ---- ajustes ----
const int TAXA = 16000;
const int VOLUME = 3000;         // o máximo é 32767
const int SUSTO = 300;           // menor = mais sensível

const uint16_t PRETO = RGB565(0, 0, 0);
const uint16_t LUZ   = RGB565(255, 220, 156);

I2SClass voz;
I2SClass ouvido;
Arduino_DataBus *fios = new Arduino_ESP32SPI(TELA_DC, TELA_CS, TELA_SCL, TELA_SDA, GFX_NOT_DEFINED);
Arduino_GFX *tela = new Arduino_GC9B72(fios, TELA_RST, 0, false, 360, 360);

const int AMOSTRAS = 512;
int32_t escuta[AMOSTRAS];
float silencio = 0;              // o barulho normal do ambiente
unsigned long proximaPiscada = 3000;

void desenharOlhos(int altura) {
  const int largura = 64;
  const int centros[2] = { 130, 230 };
  for (int x : centros) {
    tela->fillRect(x - largura / 2, 100, largura, 160, PRETO);
    tela->fillRoundRect(x - largura / 2, 180 - altura / 2, largura, altura, min(largura, altura) / 2, LUZ);
  }
}

void tocar(float frequencia, int duracao) {
  int total = TAXA / 1000 * duracao;
  for (int i = 0; i < total; i++) {
    float suave = min(1.0f, min(i, total - i) / 200.0f);
    int16_t onda = sinf(2 * PI * frequencia * i / TAXA) * VOLUME * suave;
    int16_t amostra[2] = { onda, onda };
    voz.write(amostra, sizeof(amostra));
  }
}

int medirSom() {
  int lidas = ouvido.readBytes((char *)escuta, sizeof(escuta)) / sizeof(int32_t);
  if (lidas == 0) return 0;
  int64_t soma = 0;
  for (int i = 0; i < lidas; i++) soma += escuta[i] >> 12;
  int32_t media = soma / lidas;
  int64_t total = 0;
  for (int i = 0; i < lidas; i++) total += abs((escuta[i] >> 12) - media);
  return total / lidas;
}

void aprenderSilencio() {
  for (int i = 0; i < 20; i++) medirSom();   // joga fora o começo
  silencio = 0;
  for (int i = 0; i < 20; i++) silencio += medirSom() / 20.0f;
}

void setup() {
  Serial.begin(115200);

  pinMode(TELA_BL, OUTPUT);
  digitalWrite(TELA_BL, HIGH);
  tela->begin(20000000);
  tela->fillScreen(PRETO);
  desenharOlhos(10);

  voz.setPins(VOZ_BCLK, VOZ_LRC, VOZ_DIN);
  ouvido.setPins(MIC_SCK, MIC_WS, -1, MIC_SD);
  bool ok = voz.begin(I2S_MODE_STD, TAXA, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO)
         && ouvido.begin(I2S_MODE_STD, TAXA, I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_MONO);
  if (!ok) {
    Serial.println("O som nao iniciou.");
    while (true) delay(1000);
  }

  aprenderSilencio();
  desenharOlhos(116);
  tocar(523, 120);
  tocar(784, 200);
  tocar(0, 200);
  aprenderSilencio();
}

void loop() {
  int nivel = medirSom();

  if (nivel > silencio + SUSTO) {
    Serial.println("Ouvi!");
    desenharOlhos(156);          // arregala
    tocar(880, 90);
    tocar(1175, 160);
    tocar(0, 250);
    desenharOlhos(116);
    aprenderSilencio();
    proximaPiscada = millis() + 3000;
    return;
  }

  silencio = silencio * 0.98f + nivel * 0.02f;

  if (millis() > proximaPiscada) {
    desenharOlhos(10);
    delay(80);
    desenharOlhos(116);
    proximaPiscada = millis() + random(2000, 5000);
  }
}
`,
};
