"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { fleet, statuses } from "./demo";

const pageSize = 6;

export function FleetTable() {
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const rows = fleet.filter(item => !filter || filter === item.status);
  const start = page * pageSize;
  const end = Math.min(start + pageSize, rows.length);
  return (
    <section className="card fleet min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Situação da frota</h2>
        <label className="select">
          <select aria-label="Filtrar situação da frota" value={filter} onChange={event => {
            setFilter(event.target.value);
            setPage(0);
          }}>
            <option value="">Todas as situações</option>
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select>
          <Icon name="down" size={14} />
        </label>
      </div>
      <table aria-label="Situação da frota demonstrativa">
        <thead><tr><th>Código</th><th>Máquina</th><th>Modelo</th><th>Horímetro</th><th>Situação</th></tr></thead>
        <tbody>
          {rows.slice(start, end).map(item => (
            <tr key={item.id}>
              <th scope="row">{item.id}</th>
              <td>{item.category}</td>
              <td>{item.model}</td>
              <td>{item.hours.toLocaleString("pt-BR")} h</td>
              <td><span className={`badge tone-${statuses.indexOf(item.status) + 1}`}>{item.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination flex items-center justify-end gap-2">
        <span aria-live="polite" className="mr-auto">{start + 1}–{end} de {rows.length} máquinas</span>
        <button disabled={!page} aria-label="Página anterior" onClick={() => setPage(page - 1)}><Icon name="prev" size={16} /></button>
        <button disabled={end === rows.length} aria-label="Próxima página" onClick={() => setPage(page + 1)}><Icon name="next" size={16} /></button>
      </div>
    </section>
  );
}
