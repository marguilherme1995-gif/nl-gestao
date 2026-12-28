import { AdminShell } from "@/components/admin/shell";
import "./admin.css";

export default function PanelLayout({ children }: LayoutProps<"/painel">) {
  return <AdminShell>{children}</AdminShell>;
}
