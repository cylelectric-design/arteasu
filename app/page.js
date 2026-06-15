import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProcessTriptych from "@/components/ProcessTriptych";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60; // refresca el contenido cada minuto

async function getData() {
  try {
    const supabase = createClient();
    const [{ data: projects }, { data: catalog }] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(2),
      supabase
        .from("catalog")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(3),
    ]);
    return { projects: projects || [], catalog: catalog || [] };
  } catch {
    return { projects: [], catalog: [] };
  }
}

export default async function Home() {
  const { projects, catalog } = await getData();

  return (
    <>
      <Nav />

      {/* HERO — el proceso del estudio como tesis */}
      <section className="mx-auto max-w-content px-6 pt-16 pb-12 md:pt-24">
        <p className="eyebrow">Estudio de arte · murales · restauración · acabados</p>
        <h1 className="mt-5 font-display text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl max-w-4xl">
          De la pared en bruto
          <br />
          a la obra que <span className="text-pigment italic">permanece</span>.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink/80">
          Documentamos cada encargo paso a paso. Tú ves cómo nace tu proyecto —
          antes, durante y después— y lo gestionas todo desde tu área de cliente.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/presupuesto"
            className="bg-ink text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors"
          >
            Pedir presupuesto
          </Link>
          <Link
            href="/proyectos"
            className="border border-ink px-6 py-3 text-sm font-mono uppercase tracking-wider hover:border-pigment hover:text-pigment transition-colors"
          >
            Ver proyectos
          </Link>
        </div>

        {/* Banda de proceso */}
        <div className="mt-14 border-t border-line pt-8 grid grid-cols-3 gap-6 max-w-2xl">
          {[
            ["01", "Antes", "Estado original y diagnóstico"],
            ["02", "Durante", "Ejecución y seguimiento"],
            ["03", "Después", "Entrega y resultado final"],
          ].map(([n, t, d]) => (
            <div key={n}>
              <div className="font-mono text-pigment text-sm">{n}</div>
              <div className="font-display text-xl mt-1">{t}</div>
              <p className="text-sm text-stone mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROYECTOS DESTACADOS */}
      <section className="mx-auto max-w-content px-6 py-12">
        <div className="flex items-end justify-between border-b border-line pb-4">
          <h2 className="font-display text-3xl">Proyectos recientes</h2>
          <Link href="/proyectos" className="text-sm font-mono uppercase tracking-wider hover:text-pigment">
            Ver todos →
          </Link>
        </div>

        {projects.length === 0 ? (
          <EmptyHint area="proyectos" />
        ) : (
          <div className="mt-8 grid gap-12 md:grid-cols-2">
            {projects.map((p) => (
              <ProcessTriptych key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>

      {/* CATÁLOGO */}
      <section className="mx-auto max-w-content px-6 py-12">
        <div className="flex items-end justify-between border-b border-line pb-4">
          <h2 className="font-display text-3xl">Servicios y catálogo</h2>
          <Link href="/catalogo" className="text-sm font-mono uppercase tracking-wider hover:text-pigment">
            Ver catálogo →
          </Link>
        </div>

        {catalog.length === 0 ? (
          <EmptyHint area="catálogo" />
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {catalog.map((c) => (
              <div key={c.id} className="border border-line p-5">
                <div className="font-display text-xl">{c.title}</div>
                {c.description && (
                  <p className="mt-2 text-sm text-stone">{c.description}</p>
                )}
                <div className="mt-4 font-mono text-pigment">
                  {Number(c.price).toLocaleString("es-ES", {
                    style: "currency",
                    currency: "EUR",
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-content px-6 py-16">
        <div className="bg-ink text-paper p-10 md:p-16">
          <p className="eyebrow text-paper/60">¿Tienes un proyecto en mente?</p>
          <h2 className="mt-3 font-display text-3xl md:text-5xl max-w-2xl">
            Cuéntanos la idea y te enviamos un presupuesto en PDF.
          </h2>
          <Link
            href="/presupuesto"
            className="inline-block mt-8 bg-pigment text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-paper hover:text-ink transition-colors"
          >
            Empezar presupuesto
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}

function EmptyHint({ area }) {
  return (
    <div className="mt-8 border border-dashed border-line p-8 text-sm text-stone font-mono">
      Aún no hay {area} publicados. Entra en{" "}
      <Link href="/admin" className="text-pigment underline">
        /admin
      </Link>{" "}
      para añadir contenido (o comprueba que Supabase está conectado).
    </div>
  );
}
