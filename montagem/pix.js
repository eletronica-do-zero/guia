/*
  Convite para apoiar o projeto com um Pix de qualquer valor.
  Aparece uma vez no passo "ola", quando a mensagem chega, e fica no fim do guia.

  ativo:  false esconde tudo. Só ligar com a chave cadastrada no banco e um Pix de teste recebido.
  codigo: o "Pix copia e cola" da chave, sem valor fixo. O teste.mjs confere se está inteiro.
  qr:     a imagem desse mesmo código, em fotos/.
*/
const PIX = { ativo: false, chave: "contato@edu7code.com.br", codigo: "00020126450014br.gov.bcb.pix0123contato@edu7code.com.br5204000053039865802BR5909Edu7 Code6006BRASIL62070503***63049F8F", qr: "pix.png" };
