import { notFound } from "next/navigation";
import Link from "next/link";
import { modules } from "@/components/admin/navigation";
import { Icon } from "@/components/ui/icon";

export function generateStaticParams() {
  return modules.slice(1).map(({ slug }) => ({ modulo: slug }));
}

async function getModule(params: PageProps<"/painel/[modulo]">["params"]) {
  const { modulo } = await params;
  return modules.find(({ slug }) => slug === modulo) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/painel/[modulo]">) {
  return { title: (await getModule(params)).name };
}

export default async function ModulePage({ params }: PageProps<"/painel/[modulo]">) {
  const item = await getModule(params);
  return (
    <>
      <h1>{item.name}</h1>
      <section className="card mt-6 flex flex-col items-center gap-4 px-5 py-16 text-center">
        <Icon name={item.icon} size={36} />
        <h2>Módulo em planejamento</h2>
        <p>As funções de {item.name.toLowerCase()} ainda não estão disponíveis nesta demonstração.</p>
        <Link href="/painel" className="primary">Voltar à visão geral</Link>
      </section>
    </>
  );
}
