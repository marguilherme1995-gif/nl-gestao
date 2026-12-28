import { Icon } from "@/components/ui/icon";
import { categories, fleet, reference, statuses } from "@/modules/indicadores/demo";
import { FleetTable } from "@/modules/indicadores/fleet-table";
import { Finance } from "@/modules/indicadores/finance";

export const metadata = { title: "Visão geral" };

const cards = [
  { name: "Total da frota", icon: "machine", count: fleet.length },
  ...statuses.map((status, i) => ({
    name: ["Em operação", "Disponíveis", "Em manutenção"][i],
    icon: (["play", "check", "tool"] as const)[i],
    count: fleet.filter(item => item.status === status).length,
  })),
] as const;

function Composition() {
  const groups = categories.map(name => ({
    name, count: fleet.filter(item => item.category === name).length,
  }));
  return (
    <section className="card composition">
      <h2>Composição da frota</h2>
      <div className="fleet-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {groups.map(({ name, count }, i) => {
            const start = groups.slice(0, i).reduce((sum, group) => sum + group.count, 0);
            return <circle key={name} cx="60" cy="60" r="52" fill="none" strokeWidth="14"
              stroke={`var(--slice-${i})`} pathLength={fleet.length}
              strokeDasharray={`${count - 0.12} ${fleet.length}`} strokeDashoffset={-start}
              transform="rotate(-90 60 60)" />;
          })}
        </svg>
        <div><strong>{fleet.length}</strong>Máquinas</div>
      </div>
      <ul className="space-y-2.5">
        {groups.map(({ name, count }, i) => (
          <li className="flex items-center gap-2.5" key={name}>
            <span className="key" style={{ background: `var(--slice-${i})` }} />
            {name}<strong className="ml-auto">{count}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  return (
    <div className="dashboard grid">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1>Visão geral</h1>
          <p className="muted mt-1">Dados demonstrativos da frota e do financeiro</p>
        </div>
        <span className="date flex items-center gap-2"><Icon name="calendar" size={17} />{reference}</span>
      </div>
      <section className="stats grid grid-cols-2 lg:grid-cols-4" aria-label="Resumo da frota">
        {cards.map(({ name, count, icon }, i) => (
          <article className="card stat" key={name}>
            <div className={`stat-icon tone-${i}`}><Icon name={icon} size={25} /></div>
            <div><h2>{name}</h2><strong>{count}</strong></div>
          </article>
        ))}
      </section>
      <div className="charts grid">
        <Finance />
        <Composition />
      </div>
      <FleetTable />
    </div>
  );
}
