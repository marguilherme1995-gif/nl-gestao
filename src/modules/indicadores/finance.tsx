"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { currency, financials } from "./demo";

const ticks = [250, 200, 150, 100, 50, 0];

export function Finance() {
  const [period, setPeriod] = useState(6);
  const months = financials.slice(-period);
  const { revenue, expense } = financials[financials.length - 1];
  const totals = [
    { label: "Receitas do mês", amount: revenue, icon: "up" },
    { label: "Despesas do mês", amount: expense, icon: "expense" },
    { label: "Resultado do mês", amount: revenue - expense, icon: "trend" },
  ] as const;

  return (
    <section className="card finance min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Desempenho financeiro</h2>
        <label className="select">
          <select aria-label="Período do gráfico" value={period} onChange={e => setPeriod(Number(e.target.value))}>
            {[3, 6, 12].map(n => <option value={n} key={n}>Últimos {n} meses</option>)}
          </select>
          <Icon name="down" size={14} />
        </label>
      </div>
      <dl className="totals" aria-label="Valores do mês de referência">
        {totals.map(({ label, amount, icon }) => (
          <div key={label}>
            <dt className="flex items-center gap-1"><Icon name={icon} size={16} />{label}</dt>
            <dd>{currency.format(amount)}</dd>
          </div>
        ))}
      </dl>
      <div className="plot" data-period={period}>
        <div className="axis" aria-hidden="true">
          {ticks.map(n => <span key={n}>{n ? n + " mil" : 0}</span>)}
        </div>
        {months.map(({ month, revenue, expense }) => (
          <div key={month} className="bars" tabIndex={0} role="img"
            aria-label={`${month}, receitas ${currency.format(revenue)}, despesas ${currency.format(expense)}`}>
            <span className="income" style={{ height: revenue / (ticks[0] * 10) + "%" }} />
            <span className="cost" style={{ height: expense / (ticks[0] * 10) + "%" }} />
            <small>{month}</small>
            <div className="tip">{month}<br />Receitas {currency.format(revenue)}<br />Despesas {currency.format(expense)}</div>
          </div>
        ))}
      </div>
      <div className="legend flex items-center justify-center gap-5">
        <span><i className="key income" />Receitas</span>
        <span><i className="key cost" />Despesas</span>
      </div>
    </section>
  );
}
