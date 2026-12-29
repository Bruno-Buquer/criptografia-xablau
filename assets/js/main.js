import { xablauDecode, xablauEncode } from "./cipher.js";

const elements = {
  encodeTab: document.querySelector("#encodeTab"),
  decodeTab: document.querySelector("#decodeTab"),
  key: document.querySelector("#key"),
  input: document.querySelector("#inputText"),
  output: document.querySelector("#outputText"),
  inputLabel: document.querySelector("#inputLabel"),
  outputLabel: document.querySelector("#outputLabel"),
  runButton: document.querySelector("#runButton"),
  runButtonText: document.querySelector("#runButtonText"),
  clearButton: document.querySelector("#clearButton"),
  copyButton: document.querySelector("#copyButton"),
  feedback: document.querySelector("#feedback")
};

let currentMode = "encode";

function setFeedback(message, type = "default") {
  elements.feedback.textContent = message;
  elements.feedback.classList.toggle("is-error", type === "error");
  elements.feedback.classList.toggle("is-success", type === "success");
}

function setMode(mode) {
  currentMode = mode;
  const isEncoding = mode === "encode";

  elements.encodeTab.classList.toggle("is-active", isEncoding);
  elements.decodeTab.classList.toggle("is-active", !isEncoding);
  elements.encodeTab.setAttribute("aria-pressed", String(isEncoding));
  elements.decodeTab.setAttribute("aria-pressed", String(!isEncoding));
  elements.inputLabel.textContent = isEncoding ? "Mensagem original" : "Mensagem codificada";
  elements.outputLabel.textContent = isEncoding ? "Resultado codificado" : "Mensagem decodificada";
  elements.runButtonText.textContent = isEncoding ? "Codificar mensagem" : "Decodificar mensagem";
  elements.input.placeholder = isEncoding
    ? "Digite ou cole sua mensagem aqui..."
    : "Cole aqui a sequência de palavras Xablau...";
  elements.output.value = "";
  elements.copyButton.disabled = true;
  setFeedback(isEncoding ? "Modo de codificação selecionado." : "Modo de decodificação selecionado.");
}

function runConversion() {
  const message = elements.input.value;
  const key = elements.key.value || "XABLAU";

  if (!message.trim()) {
    elements.output.value = "";
    elements.copyButton.disabled = true;
    setFeedback("Digite uma mensagem antes de continuar.", "error");
    elements.input.focus();
    return;
  }

  try {
    elements.output.value = currentMode === "encode"
      ? xablauEncode(message, key)
      : xablauDecode(message, key);
    elements.copyButton.disabled = elements.output.value.length === 0;
    setFeedback(currentMode === "encode" ? "Mensagem codificada com sucesso." : "Mensagem decodificada com sucesso.", "success");
  } catch (error) {
    elements.output.value = "";
    elements.copyButton.disabled = true;
    setFeedback(error.message || "Não foi possível processar essa mensagem.", "error");
  }
}

function clearFields() {
  elements.input.value = "";
  elements.output.value = "";
  elements.copyButton.disabled = true;
  setFeedback("Campos limpos.");
  elements.input.focus();
}

async function copyResult() {
  const result = elements.output.value;
  if (!result) return;

  try {
    await navigator.clipboard.writeText(result);
    setFeedback("Resultado copiado para a área de transferência.", "success");
  } catch {
    // Fallback para ambientes em que a Clipboard API não está disponível.
    elements.output.focus();
    elements.output.select();
    const copied = document.execCommand("copy");
    setFeedback(
      copied ? "Resultado copiado para a área de transferência." : "Não foi possível copiar automaticamente. Selecione e copie o resultado.",
      copied ? "success" : "error"
    );
  }
}

elements.encodeTab.addEventListener("click", () => setMode("encode"));
elements.decodeTab.addEventListener("click", () => setMode("decode"));
elements.runButton.addEventListener("click", runConversion);
elements.clearButton.addEventListener("click", clearFields);
elements.copyButton.addEventListener("click", copyResult);

elements.input.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    runConversion();
  }
});
