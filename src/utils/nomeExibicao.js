/** Nomes legados → forma canônica de exibição (maiúsculas). */
const NOMES_CANONICOS = {
  "luciana fernandes": "LUCIANA F.",
  "anna beatriz": "A. BEATRIZ",
  bianca: "BIANCA ROCHA",
  "bianca m.": "BIANCA MADUREIRA",
  "bianca m": "BIANCA MADUREIRA",
};

/**
 * Pessoas renomeadas: o Firestore continua usando o nome antigo como chave,
 * para que escalas e indisponibilidades já gravadas sigam valendo.
 */
const CHAVES_LEGADAS = {
  "bianca rocha": "bianca",
  "bianca madureira": "bianca m.",
};

/** Chave minúscula (com acentos) usada no Firestore a partir do nome da lista. */
export function chaveLegada(nome) {
  const minusculo = String(nome).toLowerCase();
  return CHAVES_LEGADAS[minusculo] ?? minusculo;
}

/** Chave de comparação: minúsculas, sem acentos e espaços extras. */
function chaveComparacaoNome(nome) {
  return String(nome)
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

/**
 * Normaliza nome para exibição e comparação (preserva "disponível").
 */
export function normalizarNomePessoa(nome) {
  if (!nome || typeof nome !== "string") return nome;
  const trimmed = nome.trim().replace(/\s+/g, " ");
  if (!trimmed) return nome;
  if (chaveComparacaoNome(trimmed) === "disponivel") return "disponível";
  // Duplas ("ALAN/BIANCA") são normalizadas nome a nome.
  return trimmed
    .split("/")
    .map((parte) => NOMES_CANONICOS[chaveComparacaoNome(parte)] ?? parte.toUpperCase())
    .join("/");
}

/** Valor gravado em Firestore (pessoaNome em minúsculas). */
export function pessoaNomeFirestore(nome) {
  const canon = normalizarNomePessoa(nome);
  if (canon === "disponível") return canon;
  return canon
    .split("/")
    .map((parte) => {
      const chave = chaveComparacaoNome(parte);
      return CHAVES_LEGADAS[chave] ?? chave;
    })
    .join("/");
}

/** Nome formatado para UI, exportação e relatórios. */
export function nomeParaExibicao(nome) {
  const canon = normalizarNomePessoa(nome);
  if (!canon) return "";
  if (canon === "disponível") return "DISPONÍVEL";
  return canon;
}

/**
 * Dupla (ex.: ALAN/JOAO) → IDs individuais para contagem no relatório.
 * Nome simples retorna array com um único ID.
 */
export function expandirPessoasEscala(nome) {
  if (!nome || typeof nome !== "string") return [];
  if (chaveComparacaoNome(nome) === "disponivel") return [];

  const canon = normalizarNomePessoa(nome);
  const partes = canon.split("/").map((p) => p.trim()).filter(Boolean);
  const ids = [];
  const vistos = new Set();

  for (const parte of partes) {
    const pl = pessoaNomeFirestore(parte);
    if (pl && pl !== "disponível" && !vistos.has(pl)) {
      vistos.add(pl);
      ids.push(pl);
    }
  }

  return ids;
}

/** Aplica normalização a todos os valores do mapa de escalas. */
export function normalizarMapaEscalas(mapa) {
  if (!mapa || typeof mapa !== "object") return mapa;
  const out = {};
  for (const [chave, valor] of Object.entries(mapa)) {
    out[chave] = typeof valor === "string" ? normalizarNomePessoa(valor) : valor;
  }
  return out;
}
