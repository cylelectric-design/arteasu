import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProcessTriptych from "@/components/ProcessTriptych";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;
export const metadata = { title: "Proyectos · Arteasu" };

async function getProjects() {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    return data || [];
  } catch {
    return [];
  }
}

export default async function ProyectosPage() {
  const projects = await getProjects();

  return (
    <>
      <Nav />
      <section className="mx-auto max-w-content px-6 pt-16 pb-8">
        <p className="eyebrow">Portfolio</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Proyectos</h1>
        <p className="mt-4 max-w-xl text-stone">
          Cada encargo, documentado en tres tiempos. Pasa el dedo o el ratón para
          comparar el antes y el después.
        </p>
      </section>

      <section className="mx-auto max-w-content px-6 pb-16">
        {projects.length === 0 ? (
          <div className="border border-dashed border-line p-10 text-sm text-stone font-mono">
            Todavía no hay proyectos publicados.
          </div>
        ) : (
          <div className="grid gap-14 md:grid-cols-2">
            {projects.map((p) => (
              <ProcessTriptych key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}
