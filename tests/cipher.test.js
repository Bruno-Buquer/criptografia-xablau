import test from "node:test";
import assert from "node:assert/strict";
import { xablauDecode, xablauEncode } from "../assets/js/cipher.js";

test("codifica e decodifica uma mensagem simples", () => {
  const message = "mensagem de teste";
  const key = "XABLAU";
  assert.equal(xablauDecode(xablauEncode(message, key), key), message);
});

test("preserva acentos, símbolos e emojis", () => {
  const message = "Olá, mundo! Café, ação e 🐎";
  const key = "chave-123";
  assert.equal(xablauDecode(xablauEncode(message, key), key), message);
});

test("gera o mesmo resultado para a mesma mensagem e chave", () => {
  const message = "consistência";
  const key = "minha-chave";
  assert.equal(xablauEncode(message, key), xablauEncode(message, key));
});

test("chaves diferentes geram sequências diferentes", () => {
  const message = "mensagem";
  assert.notEqual(xablauEncode(message, "chave-a"), xablauEncode(message, "chave-b"));
});

test("recusa palavras que não pertencem ao vocabulário", () => {
  assert.throws(() => xablauDecode("palavra-inexistente", "XABLAU"), /não pertence ao vocabulário/);
});
