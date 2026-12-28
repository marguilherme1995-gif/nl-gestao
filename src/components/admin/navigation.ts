import type { IconName } from "@/components/ui/icon";

export const modules = [
  { slug: "", name: "Visão geral", icon: "overview" },
  { slug: "frota", name: "Frota", icon: "truck" },
  { slug: "operacoes", name: "Operações", icon: "operations" },
  { slug: "manutencoes", name: "Manutenções", icon: "tool" },
  { slug: "locacoes", name: "Locações", icon: "contract" },
  { slug: "financeiro", name: "Financeiro", icon: "wallet" },
  { slug: "documentos", name: "Documentos", icon: "folder" },
  { slug: "indicadores", name: "Indicadores", icon: "bars" },
  { slug: "configuracoes", name: "Configurações", icon: "settings" },
] as const satisfies readonly { slug: string; name: string; icon: IconName }[];

export function moduleUrl(slug: string) {
  return slug ? `/painel/${slug}` : "/painel";
}
