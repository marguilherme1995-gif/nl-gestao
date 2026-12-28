import Link from "next/link";
import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { Excavator } from "@/components/ui/excavator";

export default function Home() {
  return (
    <div className="entry">
      <header><Brand /></header>
      <main>
        <div>
          <p className="eyebrow">Máquinas pesadas</p>
          <h1>Sistema Integrado de Gestão</h1>
          <Link className="primary" href="/painel">Acessar painel <Icon name="next" size={18} /></Link>
        </div>
        <Excavator />
      </main>
      <footer className="flex flex-wrap justify-between gap-2">
        <span>Ambiente demonstrativo · Dados fictícios</span>
        <span>Versão 0.1.0</span>
      </footer>
    </div>
  );
}
