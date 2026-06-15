import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ClientLookup from "@/components/ClientLookup";

export const metadata = { title: "Área cliente · Arteasu" };

export default function ClientePage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-content px-6 pt-16 pb-8">
        <p className="eyebrow">Tu proyecto</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Área de cliente</h1>
        <p className="mt-4 max-w-xl text-stone">
          Consulta el estado de tu presupuesto, descarga el PDF y abona la señal
          cuando estés listo. Solo necesitas tu número de referencia.
        </p>
      </section>
      <section className="mx-auto max-w-content px-6 pb-16">
        <ClientLookup />
      </section>
      <Footer />
    </>
  );
}
