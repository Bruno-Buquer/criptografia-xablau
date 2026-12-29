const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const DEFAULT_KEY = "XABLAU";
const PAD_WORD = "valeu";

// Uma palavra para cada símbolo do alfabeto Base64.
const WORDS = [
  "rapaiz", "meufi", "xablau", "chat", "doido", "mermao", "visse", "oxente",
  "vixe", "eita", "trem", "sinistro", "daora", "mano", "breu", "suave",
  "deboa", "marmita", "gado", "cria", "bagulho", "cabuloso", "arretado", "sussa",
  "trampo", "role", "treta", "bolado", "avexado", "partiu", "salve", "coe",
  "egua", "bicho", "cabra", "massa", "show", "topzera", "mizeravi", "lek",
  "mermo", "trocado", "fita", "parada", "corre", "gringo", "patrao", "rocha",
  "zica", "sinuca", "resenha", "zoeira", "gambiarra", "rango", "bora", "misera",
  "sinistrao", "caolho", "figurinha", "bagaco", "gastura", "cabresto", "jegue", "arrocha"
];

function stringToSeed(value) {
  let seed = 0;
  for (let index = 0; index < value.length; index += 1) {
    seed = (seed * 31 + value.charCodeAt(index)) >>> 0;
  }
  return seed || 1;
}

function mulberry32(seed) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWords(key) {
  const words = [...WORDS];
  const random = mulberry32(stringToSeed(key || DEFAULT_KEY));

  for (let index = words.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [words[index], words[swapIndex]] = [words[swapIndex], words[index]];
  }

  return words;
}

function buildMaps(key) {
  const shuffledWords = shuffleWords(key);
  const encodeMap = new Map();
  const decodeMap = new Map();

  [...BASE64_ALPHABET].forEach((symbol, index) => {
    encodeMap.set(symbol, shuffledWords[index]);
    decodeMap.set(shuffledWords[index], symbol);
  });

  encodeMap.set("=", PAD_WORD);
  decodeMap.set(PAD_WORD, "=");

  return { encodeMap, decodeMap };
}

function xorBytes(bytes, keyBytes) {
  const result = new Uint8Array(bytes.length);

  for (let index = 0; index < bytes.length; index += 1) {
    result[index] = bytes[index] ^ keyBytes[index % keyBytes.length];
  }

  return result;
}

function bytesToBase64(bytes) {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(value) {
  let binary;

  try {
    binary = atob(value);
  } catch {
    throw new Error("O conteúdo não corresponde a uma sequência Base64 válida.");
  }

  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function wordsToText(value, map) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";

  return words.map((word) => {
    const symbol = map.get(word);
    if (symbol === undefined) {
      throw new Error(`A palavra "${word}" não pertence ao vocabulário Xablau.`);
    }
    return symbol;
  }).join("");
}

/** Codifica um texto usando a chave informada. */
export function xablauEncode(message, key = DEFAULT_KEY) {
  if (typeof message !== "string") {
    throw new TypeError("A mensagem precisa ser um texto.");
  }

  const validKey = key || DEFAULT_KEY;
  const encoder = new TextEncoder();
  const messageBytes = encoder.encode(message);
  const keyBytes = encoder.encode(validKey);
  const combinedBytes = xorBytes(messageBytes, keyBytes);
  const base64 = bytesToBase64(combinedBytes);
  const { encodeMap } = buildMaps(validKey);

  return [...base64].map((symbol) => encodeMap.get(symbol)).join(" ");
}

/** Decodifica uma sequência Xablau com a mesma chave usada na codificação. */
export function xablauDecode(encodedMessage, key = DEFAULT_KEY) {
  if (typeof encodedMessage !== "string") {
    throw new TypeError("O conteúdo codificado precisa ser um texto.");
  }

  const validKey = key || DEFAULT_KEY;
  const { decodeMap } = buildMaps(validKey);
  const base64 = wordsToText(encodedMessage, decodeMap);
  const combinedBytes = base64ToBytes(base64);
  const keyBytes = new TextEncoder().encode(validKey);
  const originalBytes = xorBytes(combinedBytes, keyBytes);

  return new TextDecoder().decode(originalBytes);
}
