# Arteasu

Web + CRM + sistema de presupuestos y pagos para un estudio de arte.

- **Web pública** → `/` , `/proyectos` , `/catalogo`
- **Pedir presupuesto** → `/presupuesto` (genera PDF + pago Stripe)
- **Área cliente** → `/cliente` (consulta por referencia)
- **Administración** → `/admin` (proyectos, catálogo, presupuestos, clientes)

Stack: **Next.js 14 (App Router) · Supabase · Stripe · PDFKit · Tailwind**.

---

## 1. Instalar en local

```bash
npm install
cp .env.local.example .env.local   # y rellena tus claves
npm run dev                         # http://localhost:3000
```

## 2. Supabase (base de datos)

1. Crea un proyecto en https://supabase.com
2. En **Project Settings → API** copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` (secreta) → `SUPABASE_SERVICE_ROLE_KEY`
3. Ve a **SQL Editor → New query**, pega el contenido de
   [`supabase/schema.sql`](./supabase/schema.sql) y pulsa **Run**.
   Esto crea las tablas, **activa RLS con políticas** y prepara el bucket
   de Storage `projects-images`.

> Nota: el script usa `gen_random_uuid()` (integrado en Supabase). Si copias
> esquemas antiguos con `uuid_generate_v4()` tendrás que activar la extensión
> `uuid-ossp` aparte — por eso aquí ya está corregido.

### Crear tu usuario de administración

**Authentication → Users → Add user** → email + contraseña.
Con ese usuario entrarás en `/admin`.

## 3. Storage (imágenes)

El SQL ya crea el bucket público `projects-images`. Si prefieres hacerlo a mano:
**Storage → New bucket → `projects-images` → marca _Public bucket_**.
El nombre debe coincidir con `NEXT_PUBLIC_SUPABASE_BUCKET`.

## 4. Stripe (pagos)

1. Crea cuenta en https://stripe.com
2. **Developers → API keys** y copia:
   - `Secret key` → `STRIPE_SECRET_KEY`
   - `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. Empieza en **modo test** (claves `sk_test_…`) y pasa a **live** cuando todo
   funcione. El checkout cobra una **señal del 30%** del total (se ajusta en
   `app/api/checkout/route.js`).

## 5. Subir a GitHub

```bash
git init
git add .
git commit -m "arteasu deploy"
git branch -M main
git remote add origin https://github.com/TUUSUARIO/arteasu.git
git push -u origin main
```

## 6. Deploy en Vercel

1. https://vercel.com → **New Project** → importa el repo `arteasu`.
2. Framework: **Next.js** (autodetectado).
3. **Environment Variables** → añade TODAS las de `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_BUCKET`,
   `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`,
   `NEXT_PUBLIC_SITE_URL`.
4. **Deploy**.

## 7. Conectar el dominio `arteasu.eu`

En Vercel: **Settings → Domains → Add** `arteasu.eu` (y `www.arteasu.eu`).

En tu proveedor de dominio, añade los DNS que te indique Vercel. Lo habitual:

```
A      @     76.76.21.21
CNAME  www   cname.vercel-dns.com
```

> Vercel te muestra los valores exactos. La propagación DNS puede tardar
> de minutos a 48 h.

---

## Cómo funciona

**Cliente:** entra en la web → pide presupuesto → recibe PDF al instante →
opcionalmente paga la señal por Stripe → consulta su estado en `/cliente`.

**Estudio (tú):** entras en `/admin` → creas proyectos con sus fases
(antes/durante/después) → subes imágenes → publicas catálogo → revisas
solicitudes y cambias su estado → gestionas clientes.

## Errores típicos al desplegar

1. **Variables `.env` mal copiadas** → revisa que no sobren espacios y que
   `SUPABASE_SERVICE_ROLE_KEY` esté en Vercel (sin `NEXT_PUBLIC_`).
2. **RLS sin permisos** → ejecuta el `schema.sql` completo; sin las políticas
   no se lee ni se escribe nada.
3. **DNS sin propagar** → espera y verifica en Vercel → Domains que aparece
   "Valid Configuration".

## Estructura

```
app/
  page.js                 Home
  proyectos/              Portfolio público
  catalogo/               Catálogo público
  presupuesto/            Formulario de presupuesto
  cliente/                Área de cliente (consulta por referencia)
  admin/                  Panel: login, resumen, proyectos, catálogo,
                          presupuestos, clientes
  api/
    quotes/               Crear solicitud
    quote-pdf/            Generar PDF
    quote-lookup/         Consulta de cliente
    checkout/             Pago Stripe
components/               UI reutilizable
lib/supabase/            Clientes Supabase (browser / server / admin)
supabase/schema.sql      Tablas + RLS + Storage
middleware.js            Protege /admin
```
