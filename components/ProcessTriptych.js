// Tríptico de proceso: antes → durante → después.
// Es el elemento de identidad del estudio. El proceso ES una secuencia,
// por eso aquí la numeración 01/02/03 sí aporta información real.

const STAGES = [
  { key: "before_images", n: "01", label: "Antes" },
  { key: "during_images", n: "02", label: "Durante" },
  { key: "after_images", n: "03", label: "Después" },
];

function Frame({ src, alt }) {
  if (!src) {
    return (
      <div className="aspect-[4/5] bg-ink/[0.04] border border-line flex items-center justify-center">
        <span className="font-mono text-xs text-stone">sin imagen</span>
      </div>
    );
  }
  // Usamos <img> nativo para no depender del dominio exacto en config.
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      className="aspect-[4/5] w-full object-cover border border-line"
      loading="lazy"
    />
  );
}

export default function ProcessTriptych({ project }) {
  return (
    <article>
      <div className="grid grid-cols-3 gap-3">
        {STAGES.map((s) => {
          const arr = project?.[s.key] || [];
          return (
            <figure key={s.key} className="group">
              <Frame src={arr[0]} alt={`${project?.title || "Proyecto"} — ${s.label}`} />
              <figcaption className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-xs text-pigment">{s.n}</span>
                <span className="font-mono text-[0.7rem] uppercase tracking-wider text-stone">
                  {s.label}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      {project?.title && (
        <div className="mt-4">
          <h3 className="font-display text-2xl leading-tight">{project.title}</h3>
          {project.description && (
            <p className="mt-1 text-sm text-stone max-w-prose">{project.description}</p>
          )}
        </div>
      )}
    </article>
  );
}
