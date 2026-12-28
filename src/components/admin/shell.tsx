"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Brand } from "@/components/ui/brand";
import { modules, moduleUrl } from "./navigation";

function Navigation({ compact, close }: { compact: boolean; close?: () => void }) {
  const path = usePathname();
  return (
    <>
      <div className="rail-head">
        <Link href="/" aria-label="N&L — Entrada" onClick={close}><Brand compact={compact} /></Link>
        {close && <button aria-label="Fechar menu" onClick={close}><Icon name="close" /></button>}
      </div>
      <nav aria-label="Módulos" className="flex flex-1 flex-col gap-1">
        {modules.map(({ slug, name, icon }) => (
          <Link key={slug} href={moduleUrl(slug)} onClick={close}
            title={compact ? name : undefined} aria-label={name}
            aria-current={path === moduleUrl(slug) ? "page" : undefined}>
            <Icon name={icon} />{!compact && name}
          </Link>
        ))}
      </nav>
    </>
  );
}

function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("nl-theme", root.dataset.theme);
  } catch {
    // Mantém o tema nesta página mesmo com armazenamento bloqueado.
  }
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const current = modules.find(({ slug }) => moduleUrl(slug) === path);
  return (
    <div className={compact ? "admin compact" : "admin"}>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <aside className="rail"><Navigation compact={compact} /></aside>
      <dialog ref={drawer} aria-label="Menu principal" className="rail drawer"
        onClick={event => {
          if (event.clientX > event.currentTarget.getBoundingClientRect().right) drawer.current?.close();
        }}>
        <Navigation compact={false} close={() => drawer.current?.close()} />
      </dialog>
      <div className="workspace min-w-0">
        <header className="toolbar flex items-center">
          <button className="desktop-button" aria-label={compact ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!compact} onClick={() => setCompact(!compact)}><Icon name="panel" /></button>
          <button className="mobile-button" aria-label="Abrir menu" aria-haspopup="dialog"
            onClick={() => drawer.current?.showModal()}><Icon name="menu" /></button>
          <div className="crumb hidden items-center gap-3 sm:flex">
            Painel administrativo <Icon name="next" size={14} />
            <strong>{current?.name}</strong>
          </div>
          <span className="sm:hidden font-bold">N&amp;L</span>
          <button className="theme ml-auto" aria-label="Alternar tema claro e escuro" title="Alternar tema" onClick={toggleTheme}>
            <Icon name="moon" /><Icon name="sun" />
          </button>
          <div className="session flex items-center gap-3">
            <span className="avatar" aria-hidden="true">NL</span>
            <div><strong>N&amp;L Locações</strong><small className="block">Sessão demonstrativa</small></div>
          </div>
        </header>
        <main id="conteudo" className="content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
