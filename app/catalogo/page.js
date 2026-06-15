import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;
export const metadata = { title: "Catálogo · Arteasu" };

async function getCatalog() {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("catalog")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    return data || [];
  } catch {
    return [];
  }
}

export default async function CatalogoPage() {
  const items = await getCatalog();

  return (
    <>
      <Nav />
      <section className="mx-auto max-w-content px-6 pt-16 pb-8">
        <p className="eyebrow">Servicios</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Catálogo</h1>
        <p className="mt-4 max-w-xl text-stone">
          Trabajos tipo y precios de referencia. Cada proyecto se ajusta tras una
          visita. ¿Listo? Pide tu presupuesto personalizado.
        </p>
      </section>

      <section className="mx-auto max-w-content px-6 pb-16">
        {items.length === 0 ? (
          <div className="border border-dashed border-line p-10 text-sm text-stone font-mono">
            El catálogo está vacío por ahora.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((c) => (
              <div key={c.id} className="border border-line flex flex-col">
                {c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image} alt={c.title} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="aspect-[4/3] bg-ink/[0.04] flex items-center justify-center">
                    <span className="font-mono text-xs text-stone">sin imagen</span>
                  </div>
                )}
                <div className="p-5 flex flex-col grow">
                  <h2 className="font-display text-xl">{c.title}</h2>
                  {c.description && (
                    <p className="mt-2 text-sm text-stone grow">{c.description}</p>
                  )}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono text-pigment">
                      {Number(c.price).toLocaleString("es-ES", {
                        style: "currency",
                        currency: "EUR",
                      })}
                    </span>
                    <Link
                      href={`/presupuesto?item=${encodeURIComponent(c.title)}`}
                      className="text-xs font-mono uppercase tracking-wider hover:text-pigment"
                    >
                      Solicitar →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}
