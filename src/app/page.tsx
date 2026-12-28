
export default function Home() {
  return (
    <main className="min-h-screen bg-gray-900 text-white">

      <header className="flex items-center gap-4 border-b border-gray-700 p-6">

        <div className="rounded-lg bg-orange-600 p-3 text-xl font-bold">
          N&L
        </div>

        <div>
          <h1 className="text-xl font-bold">
            N&L Locações
          </h1>
          <p className="text-sm text-gray-400">
            Máquinas pesadas
          </p>
        </div>

      </header>

      <section className="mx-auto max-w-6xl px-8 py-20">

        <p className="mb-4 text-sm font-bold text-orange-500">
          PLATAFORMA DE GESTÃO
        </p>

        <h2 className="mb-6 text-4xl font-bold">
          Sistema Integrado de Gestão
        </h2>

        <p className="mb-8 text-gray-400">
          Bem-vindo ao painel administrativo da
          N&L Locações de Máquinas Pesadas.
        </p>

        <button className="rounded-lg bg-orange-600 px-6 py-3 font-bold hover:bg-orange-700">
          Acessar painel
        </button>

      </section>

      <footer className="border-t border-gray-700 p-6 text-sm text-gray-400">
        Ambiente de desenvolvimento — Versão 0.1.0
      </footer>

    </main>
  );
}
