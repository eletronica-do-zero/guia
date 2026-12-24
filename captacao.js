/*
  PEDIDO DO GUIA POR E-MAIL. O número é o do formulário "Guia do robô", no Kit.
  Cada e-mail digitado nesta página vai direto para a lista desse formulário,
  e o Kit manda a mensagem com o botão que abre o guia.

  Isso vale também no seu computador: a página envia de verdade.
  Para ver a segunda tela sem enviar nada, abra http://localhost:4174/receber/?teste
*/
const FORMULARIO = "10379865";
const TESTE = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("teste");

const $ = (s) => document.querySelector(s);
const form = $("#pedido"), campo = $("#email"), aviso = $("#aviso"), botao = form.querySelector("button");
if (TESTE) aviso.textContent = "Modo de teste: nada é enviado.";

// Devolve "" se deu certo ou o recado para mostrar. O Kit responde "success",
// "quarantined" (pede para provar que é gente) ou "failed".
async function pedir(email) {
  if (TESTE) return "";
  const corpo = new FormData();
  corpo.append("email_address", email);
  const r = await fetch(`https://app.kit.com/forms/${FORMULARIO}/subscriptions`, {
    method: "POST", body: corpo, headers: { Accept: "application/json" },
  });
  if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  if (d.status === "success") return "";
  if (d.status === "quarantined" && /^https:\/\//.test(d.url || ""))
    return `Só mais uma conferência: <a href="${encodeURI(d.url)}" target="_blank" rel="noopener">clique aqui para provar que você não é um robô</a>.`;
  return "Esse e-mail não foi aceito. Confira se está escrito certo.";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!campo.checkValidity()) {
    aviso.textContent = "Confira o e-mail: parece que falta alguma parte.";
    return campo.focus();
  }
  const email = campo.value.trim();
  botao.disabled = true;
  aviso.textContent = "Enviando...";
  try {
    const recado = await pedir(email);
    aviso.innerHTML = recado;
    if (!recado) {
      $("#endereco").textContent = email;
      form.hidden = true;
      $("#enviado").hidden = false;
      $("#enviado").focus();
    }
  } catch {
    aviso.textContent = "Não consegui enviar agora. Confira sua internet e tente de novo.";
  }
  botao.disabled = false;
});

$("#corrigir").onclick = () => {
  $("#enviado").hidden = true;
  form.hidden = false;
  aviso.textContent = "";
  campo.focus();
};

// Os olhos da capa acompanham o ponteiro ou o toque, como no site das peças.
const olhos = $(".olhos");
function olhar(ev) {
  const r = olhos.parentElement.getBoundingClientRect();
  const dx = ev.clientX - (r.left + r.width * 0.493);
  const dy = ev.clientY - (r.top + (r.height * parseFloat(getComputedStyle(olhos).getPropertyValue("--meio-olhos"))) / 100);
  const d = Math.hypot(dx, dy) || 1;
  const alcance = Math.min(d / 300, 1) * r.width * 0.07;
  olhos.style.setProperty("--x", `${(dx / d) * alcance}px`);
  olhos.style.setProperty("--y", `${(dy / d) * alcance}px`);
}
addEventListener("pointermove", olhar, { passive: true });
addEventListener("pointerdown", olhar, { passive: true });
