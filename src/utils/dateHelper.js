// ===== src/utils/dateHelper.js =====

export function gerarDatasEscala(anoMes) {
  if (!anoMes) return [];
  
  const [ano, mes] = anoMes.split("-").map(Number);
  const primeiroDia = new Date(ano, mes - 1, 1);
  const ultimoDia = new Date(ano, mes, 0);

  const resultados = [];

  for (let d = new Date(primeiroDia); d <= ultimoDia; d.setDate(d.getDate() + 1)) {
    const diaSemana = d.getDay(); // 0 = domingo, 3 = quarta
    const y  = d.getFullYear();
    const m  = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const dataStr = `${y}-${m}-${dd}`;

    if (diaSemana === 3) {
      // Quartas-feiras
      resultados.push({
        id: `${dataStr}-quarta`,
        data: dataStr,
        tipo: "quarta",
        turno: "único"
      });
    }

    if (diaSemana === 0) {
      // Domingos: gera manhã e noite separados
      resultados.push({
        id: `${dataStr}-domingo-manha`,
        data: dataStr,
        tipo: "domingo",
        turno: "manhã"
      });
      resultados.push({
        id: `${dataStr}-domingo-noite`,
        data: dataStr,
        tipo: "domingo",
        turno: "noite"
      });
    }
  }

  return resultados;
}

/**
 * Cultos adiados. A chave é a data original, que continua sendo usada no banco
 * (escalas e indisponibilidades); só a data exibida muda.
 */
const CULTOS_ADIADOS = {
  "2027-01-20": { novaData: "2027-01-21", diaSemana: "Quinta", original: "qua 20/01" },
};

/** Dados do adiamento do culto, ou null. Cultos extras nunca são afetados. */
export function adiamentoDoCulto(dataObj) {
  if (!dataObj || dataObj.tipo === "extra") return null;
  return CULTOS_ADIADOS[dataObj.data] ?? null;
}

/** Data (YYYY-MM-DD) em que o culto de fato acontece. */
export function dataDeExibicao(dataStr) {
  return CULTOS_ADIADOS[dataStr]?.novaData ?? dataStr;
}

export function formatarData(dataStr, turno, descricao) {
  const [ano, mes, dia] = (descricao ? dataStr : dataDeExibicao(dataStr)).split("-");
  const data = new Date(ano, mes - 1, dia);
  const diaSemana = data.toLocaleDateString("pt-BR", { weekday: "long" })
    .toUpperCase()
    .replace("-FEIRA", "-FEIRA"); // mantém hífen em quarta-feira, sexta-feira etc.
  const diaMes = `${dia}/${mes}`;

  if (descricao) return `${diaSemana}, ${diaMes} (${descricao.toUpperCase()})`;
  if (turno === "manhã") return `${diaSemana}, ${diaMes} (MANHÃ)`;
  if (turno === "noite") return `${diaSemana}, ${diaMes} (NOITE)`;
  return `${diaSemana}, ${diaMes}`;
}