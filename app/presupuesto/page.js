import { Suspense } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import QuoteForm from "@/components/QuoteForm";

export const metadata = { title: "Pedir presupuesto · Arteasu" };

export default function PresupuestoPage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-content px-6 pt-16 pb-8">
        <p className="eyebrow">Sin compromiso</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Pide tu presupuesto</h1>
        <p className="mt-4 max-w-xl text-stone">
          Rellena los datos y añade los trabajos que te interesan. Recibirás un PDF
          al instante y nosotros nos pondremos en contacto contigo.
        </p>
      </section>
      <section className="mx-auto max-w-content px-6 pb-16">
        <Suspense fallback={<div className="font-mono text-sm text-stone">Cargando formulario…</div>}>
          <QuoteForm />
        </Suspense>
      </section>
      <Footer />
    </>
  );
}
