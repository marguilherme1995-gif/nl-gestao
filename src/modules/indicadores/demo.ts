// Todos os modelos, códigos, leituras e valores são exemplos sem vínculo com a frota real.
export const categories = ["Escavadeira", "Pá carregadeira", "Retroescavadeira", "Rolo compactador"] as const;
export const statuses = ["Em operação", "Disponível", "Em manutenção"] as const;
type Machine = {
  id: string;
  category: typeof categories[number];
  model: string;
  hours: number;
  status: typeof statuses[number];
};

function machine(id: string, category: Machine["category"], model: string,
  hours: number, status: Machine["status"] = "Em operação"): Machine {
  return { id, category, model, hours, status };
}

export const fleet = [
  machine("ESC-01", "Escavadeira", "CAT 320", 3280),
  machine("PAC-01", "Pá carregadeira", "Volvo L90H", 2145, "Disponível"),
  machine("RET-01", "Retroescavadeira", "JCB 3CX", 4712),
  machine("ROC-01", "Rolo compactador", "Dynapac CA250", 1850, "Em manutenção"),
  machine("ESC-02", "Escavadeira", "Komatsu PC200", 2870),
  machine("PAC-02", "Pá carregadeira", "CAT 950", 1560),
  machine("ESC-03", "Escavadeira", "Volvo EC220", 4920),
  machine("RET-02", "Retroescavadeira", "Case 580N", 3090, "Disponível"),
  machine("ESC-04", "Escavadeira", "CAT 320", 3400),
  machine("PAC-03", "Pá carregadeira", "Volvo L90H", 1930),
  machine("RET-03", "Retroescavadeira", "JCB 3CX", 1220),
  machine("ROC-02", "Rolo compactador", "CAT CS54", 2830),
  machine("ESC-05", "Escavadeira", "Komatsu PC200", 3980, "Em manutenção"),
  machine("PAC-04", "Pá carregadeira", "CAT 950", 2070),
  machine("ESC-06", "Escavadeira", "Volvo EC220", 1050),
  machine("RET-04", "Retroescavadeira", "Case 580N", 3250),
  machine("ESC-07", "Escavadeira", "CAT 320", 3410, "Disponível"),
  machine("PAC-05", "Pá carregadeira", "Volvo L90H", 4200),
  machine("ESC-08", "Escavadeira", "Komatsu PC200", 2080),
  machine("RET-05", "Retroescavadeira", "JCB 3CX", 2290),
  machine("PAC-06", "Pá carregadeira", "CAT 950", 3370),
  machine("ROC-03", "Rolo compactador", "CAT CS54", 1105, "Disponível"),
  machine("ESC-09", "Escavadeira", "Volvo EC220", 2600),
  machine("ESC-10", "Escavadeira", "CAT 320", 5100),
];

export const financials = [
  { month: "Jan", revenue: 104000, expense: 68000 },
  { month: "Fev", revenue: 131000, expense: 87000 },
  { month: "Mar", revenue: 127000, expense: 61000 },
  { month: "Abr", revenue: 163000, expense: 96000 },
  { month: "Mai", revenue: 152000, expense: 82000 },
  { month: "Jun", revenue: 172000, expense: 110000 },
  { month: "Jul", revenue: 143000, expense: 82000 },
  { month: "Ago", revenue: 182000, expense: 105000 },
  { month: "Set", revenue: 159000, expense: 93000 },
  { month: "Out", revenue: 212000, expense: 118000 },
  { month: "Nov", revenue: 196000, expense: 112000 },
  { month: "Dez", revenue: 234500, expense: 128300 },
];
export const reference = "Dezembro de 2026";
export const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency", currency: "BRL", maximumFractionDigits: 0,
});
