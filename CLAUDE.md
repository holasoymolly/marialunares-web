# CLAUDE.md — Maria Lunares

Hub document for AI assistants and developers. Keep this file lean; details live in `docs/`.

## What this is

The official website for the music artist **Maria Lunares**: a small, visual, single-purpose
site (music, videos, photos, contact, external shop). Spanish-first, with an English version.

**El género es neo-bolero espacial.** Del bolero viene la lírica —el desamor, la melancolía sin
vergüenza, en la línea de La Lupe—, no la instrumentación: musicalmente es trip-hop, electrónica
y sonidos espaciales.

> ⚠️ **Regla de copy:** «neo-bolero» **nunca aparece solo**. Siempre acompañado de trip-hop,
> electrónica, sonidos espaciales o experimental, para que no se lea como bolero tradicional.
> La regla está anotada también en `src/i18n/translations.ts`.

Maria Lunares es el proyecto de **Cinthya (Molly) Paulino**. Ya no toca formato DJ set: no usar
ese encuadre en ningún texto.

## Stack

- **Next.js 15.1.9** — Pages Router (`src/pages`), not the App Router.
- **React 18 + TypeScript** (strict).
- **Tailwind CSS 3** + some `styled-jsx` for per-page layout.
- **Icons:** `@iconify/react` (the only runtime UI dependency besides Next/React).
- **Analítica:** `@vercel/analytics` (`<Analytics />` en `_app.tsx`). Solo visitas por página: la
  cuenta de Vercel está en plan Hobby y los *custom events* requieren Pro.
- **Deploy:** Vercel. Image optimization via built-in `next/image`.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000  (⚠️ ver "Known issues")
npm run build    # production build (must pass before deploy)
npm run lint     # eslint (next lint)
node scripts/optimize-images.mjs           # portadas de estudio/ -> public/images
node scripts/nueva-cancion.mjs <slug>      # esqueleto de una canción nueva
node scripts/preparar-audio.mjs <slug> --album "X" --year AAAA   # portada + MP3 + etiquetas
node scripts/normalizar-nombres.mjs        # simula; --aplicar para renombrar
node scripts/og-image.mjs                  # regenera la tarjeta para compartir
```

## Known issues

- **`npm run dev` no hidrata React** en el entorno local actual: la web se ve bien pero nada es
  interactivo (ni el modal del newsletter, ni el reproductor, ni el overlay de compra). No hay
  ningún error en consola. **No afecta a producción.** Comprobado que ocurre también con el código
  anterior a agosto de 2026 y con Node 18/22/26, así que es del entorno, no del repo.
  Para probar interactividad en local: `npm run build && npx next start`.
- `npm run build` y `npm run dev` comparten `.next`; al pasar de uno a otro conviene `rm -rf .next`.

## File map

```
src/
  pages/            index, sobre, musica/ (grid + [slug]), videos, fotos,
                    contacto, sitemap.xml, api/subscribe (+ _app, _document)
  components/       layout, Seo, BackgroundMusic, YouTubeFacade, SoundCloudFacade,
                    AudioPlaylist (reproductor propio, audio en public/audio/), BandcampFacade,
                    Newsletter{Provider,Modal,Form}
  lib/              pauseOtherAudio.ts (un solo reproductor sonando a la vez)
  data/             releases.ts (catálogo de canciones) · photos.ts (galería de /fotos)
  i18n/             translations.ts (ES/EN dictionary) + useTranslations.ts
  styles/           globals.css
scripts/            optimize-images.mjs   (portadas -> public/images)
                    nueva-cancion.mjs     (esqueleto de una canción en estudio/)
                    preparar-audio.mjs    (portada incrustada + MP3 + etiquetas)
                    normalizar-nombres.mjs (minúsculas y guiones, con guarda)
                    og-image.mjs          (tarjeta 1200x630 para redes)
public/
  images/covers/    portadas, ml-<slug>-coverart.webp
  images/fotos/     sev/ · raices-bts/ · retratos/
  images/brand/     logo (normal y negativo)
  images/home/      póster del video de portada
  videos/           background video · og-image, favicons y robots en la raíz
estudio/            mesa de trabajo (GITIGNORED). Por canción:
                    coverart/ (00 = disco, 01+ = pistas) · audio/{wav,mp3}/ ·
                    extras/ · NOTAS.md
docs/               ARCHITECTURE.md · DESIGN.md · AUDIT.md · ASSETS.md
```

## Releases

`/musica` y las páginas `/musica/[slug]` se generan desde **`src/data/releases.ts`**. Para publicar
una canción nueva basta con añadir un objeto al array `releases`:

1. `node scripts/nueva-cancion.mjs <slug>` crea `estudio/canciones/<slug>/` con su `NOTAS.md`.
2. Deja en esa carpeta la portada (`coverart/ml-<slug>-00.jpg`) y el audio (`audio/wav/`), y corre:
   ```bash
   node scripts/optimize-images.mjs                              # portada -> public/images/covers/
   node scripts/preparar-audio.mjs <slug> --album "X" --year AAAA  # portada incrustada + MP3 + etiquetas
   ```
3. Añade la entrada al array con `slug`, `title`, `year`, `cover`, `descriptionEs`, `descriptionEn`,
   y lo que aplique: `lyrics` (sencillo) o `tracks` (EP/álbum), `credits`, `links`, `press`,
   `soundcloudTrackUrl`.
4. Pon `hasPage: true` cuando las descripciones ES/EN estén escritas. Sin ese flag la portada de
   `/musica` enlaza a `externalUrl` (smart link de Hypeddit) en lugar de a la página interna.
5. Pon en `payhipProduct` la clave del producto en Payhip (lo que va detrás de `payhip.com/b/`)
   cuando exista. Vacío = botón "Próximamente" deshabilitado. El botón abre el checkout de Payhip
   encima de la página (`payhip.js`, overlay).
6. Pon `priceUsd` con el mismo precio que cobra Payhip (el mínimo: allí se puede pagar más). Sale en
   el botón ("Comprar · US$1.50") para que nadie llegue al checkout sin saber el precio. **No se lee
   de la API de Payhip: si cambias el precio allí, cámbialo aquí.**

**Prensa.** `press` sirve para dos casos. Una reseña escrita lleva `quote`, `author` y `outlet`.
Una emisión de radio lleva `broadcast: true` y entonces la página muestra primero el hecho de que
sonó ("Sonó en KEXP (El Sonido), programada por Albina Cabrera · 7 de septiembre de 2026"), con la
cita debajo solo si existe; `show` y `date` (en ISO) son opcionales. Las citas se guardan tal como
se dijeron, sin traducir, también en la versión inglesa.

**Sencillo o disco.** Un sencillo pone su letra en `lyrics`. Un EP o álbum usa `tracks[]`: la
página lista las pistas numeradas, cada una con su título, su nota y su letra. Los dos casos
conviven; `sabes-correr` y `lejos` son sencillos, `de-noche` y `sol-trips` son discos.

**Audio (reproductor propio).** Cada canción se escucha con `AudioPlaylist`, con el MP3 servido desde
`public/audio/<slug>/` (128 kbps: `ffmpeg -i <mp3 de estudio/> -c:a libmp3lame -b:a 128k -ar 44100
-map_metadata -1 public/audio/<slug>/<nn-nombre>.mp3`). Sencillo: `audio` en el release; disco:
`audio` en cada pista. Tiene prioridad sobre `soundcloudTrackUrl` y `bandcampAlbumId`, que quedan de
reserva: sus reproductores fallan cuando el navegador bloquea las cookies de terceros (iPhone con
cookies bloqueadas, navegador de Instagram; caso real, nov-2026). Solo suena uno a la vez: al dar
play, `src/lib/pauseOtherAudio.ts` pausa los demás `<audio>` (el de fondo incluido). *Jueves* sigue en SoundCloud: es
versión de una canción ajena y no se aloja aquí.

**Música de fondo (botón «Reproducir música»).** `src/components/BackgroundMusic.tsx` arma una cola
con toda la música que tiene audio propio, sacada de `releases.ts`: de la más nueva a la más vieja
por `year` (a igual año, el orden del array). Sencillo = su `audio`; disco = cada pista con `audio`.
Un disco puede limitar qué pistas entran con `backgroundTracks` (números de pista, desde 1): *Sol:
Trips* solo pone la remezcla de Maria Lunares. Al acabar una pista pasa sola a la siguiente; tras la
última, para y vuelve al principio. Mientras suena, el botón muestra el título. Una canción nueva
con `audio` entra sola al principio de la cola; no hay que tocar el componente.

El sitemap (`src/pages/sitemap.xml.ts`) se genera desde ese mismo array, así que la ruta nueva
aparece sola. No hay ningún otro archivo que tocar.

**Dónde vive cada texto:** las etiquetas de interfaz (Escuchar, Descargar, Letra, Créditos) están en
`src/i18n/translations.ts` porque son fijas y pocas. El contenido por canción (descripciones ES/EN,
letra, créditos, enlaces) vive en `releases.ts`: crece con cada release y pertenece al catálogo, no
al diccionario.

## Páginas de contenido

- **`/sobre`** (en inglés, `/about`) — identidad del proyecto: apertura, qué es Maria Lunares,
  el alter ego ML, la historia y el cierre con CTA. Todo el copy en `translations.ts` (`sobre`
  y `brand`).
- El slug cambia entre idiomas solo en esta página. `next.config.js` reescribe `/en/about` a la
  página `/sobre` y redirige `/en/sobre` para no dejar dos URLs con el mismo contenido.
  `<Seo>` acepta una prop `paths` para declarar la ruta canónica de cada idioma.

## Newsletter

La lista de correo es propia y vive en **Kit** (antes ConvertKit). El botón "Newsletter" del
`Layout` y la CTA de las páginas de release abren el mismo modal nativo
(`NewsletterProvider` → `NewsletterModal` → `NewsletterForm`), que envía el correo a la API route
`src/pages/api/subscribe.ts`. El Google Form (`forms.gle/...`) quedó retirado.

Variables de entorno (Vercel + `.env.local`, ver `.env.example`):

| Variable | Uso |
|---|---|
| `KIT_API_KEY` | API key v4 de Kit. Solo server-side, nunca en el bundle del cliente. |
| `KIT_FORM_ID` | ID del formulario de Kit al que se suscribe la gente. |

El alta contra Kit v4 son **dos llamadas, en este orden**:

1. `POST /v4/subscribers` — crea el suscriptor en la cuenta.
2. `POST /v4/forms/{KIT_FORM_ID}/subscribers` — lo asocia al formulario.

El paso 1 no es opcional: si el correo no existe todavía, el paso 2 responde **404**, no 422.

Los suscriptores dados de alta por API entran con estado `active` (sin confirmación pendiente),
así que lo que reciba la persona depende de lo que tenga configurado ese formulario en Kit.
Para ver los formularios de la cuenta y sus IDs: `GET https://api.kit.com/v4/forms`.

## Conventions

- **Spanish-first.** Default locale `es`; English served under `/en`. All user-facing strings
  go through `src/i18n/translations.ts` — never hardcode copy in components.
- **Every page renders `<Seo>`** (`src/components/Seo.tsx`) for title/description/OG/hreflang.
- **Media:** never commit full-res files to `public/`. Drop the originals in `estudio/` and run the
  optimizer. See [docs/ASSETS.md](docs/ASSETS.md).
- **Comments and copy are in Spanish** to match the existing codebase.

## Branches & environments

| Rama | Entorno | URL |
|---|---|---|
| `main` | Production | `https://www.marialunares.com` |
| `preview` | Preview (staging) | `https://preview.marialunares.com` |

- **Todo cambio entra por `preview`.** Cuando se valida ahí, se fusiona a `main`, y ese merge es
  el que despliega producción. Nunca se trabaja directamente contra `main`.
- Las ramas de feature salen de `preview` y vuelven por PR; se borran al fusionar.
- Vercel construye una preview automática por cada rama que se sube, además de la URL fija de
  `preview` (que está atada a la rama, no a un deployment concreto).
- `preview.marialunares.com` tiene la protección de deployments de Vercel activada: pide login.

### Cuando un push parece no desplegarse

Aprendido a base de perder una tarde el 18-09-2026. Antes de dar por rota la integración con
GitHub, descarta estas dos, que dan exactamente el mismo síntoma —el dominio sirve contenido
viejo— por causas distintas:

- **El deployment se queda en "Staged".** Construye bien y queda READY, pero Vercel marca
  *Assigning Custom Domains: Skipped* y el dominio sigue en el deployment anterior. Se reconoce
  mirando los alias del deployment (`vercel inspect <url>`): si no aparecen ahí los dominios
  propios, es esto. Se arregla con **Promote** en el menú `···` del deployment. Ojo: el chevron
  pegado al botón *Visit* no es ese menú, abre un QR.
- **Vercel se salta el build de un commit ya desplegado.** Si `main` y `preview` apuntan al mismo
  SHA, solo construye el primero que llegue y el segundo no genera nada. Por eso, al fusionar a
  `main`, conviene un merge commit (`git merge --no-ff preview`): cambia el SHA y producción
  construye lo suyo.

**Para saber qué deployment sirve un dominio, no preguntes: compara el `buildId`.** Ni
`vercel inspect` ni la API de Vercel dan bien esa relación en este proyecto —los dos llegaron a
listar `www.marialunares.com` colgando de deployments que ya no lo servían, y ninguno reflejó las
asignaciones hechas a mano con `vercel alias set`. Fiarse de ellos para borrar un deployment es
tumbar el sitio. Cada build de Next.js tiene un `buildId` único, así que la comprobación real es:

```bash
bid() { curl -s "$1/musica/sabes-correr" | grep -o '"buildId":"[^"]*"' | head -1 | cut -d'"' -f4; }
bid https://www.marialunares.com                                   # el que está vivo
bid https://marialunares-<hash>-molly-ylloms-projects.vercel.app   # el candidato a borrar
```

Coinciden = es el que está sirviendo, no lo toques. **Antes de borrar cualquier deployment, pasa
esta comprobación**, y vuelve a pasarla después de cada borrado.

**No promociones a producción un deployment construido como preview.** `NEXT_PUBLIC_SITE_URL`
solo existe en el entorno Production; un build de preview se hace con el valor por defecto del
código (sin `www`) y promocionarlo dejaría las URL canónicas y el sitemap apuntando al dominio
que redirige. Producción necesita siempre un build propio.

## Environment

- **Production domain:** `https://www.marialunares.com` (the apex 308-redirects to `www`).
  `NEXT_PUBLIC_SITE_URL` is set to that value in Vercel for Production and Preview; the code
  default (without `www`) is only a fallback.
- **Preview domain:** `https://preview.marialunares.com`, atado a la rama `preview`.
- **DNS:** lo gestiona Vercel (nameservers `ns1.vercel-dns.com` / `ns2.vercel-dns.com`). El
  registrador sigue siendo GoDaddy: para cambiar nameservers hay que entrar ahí. La zona vive en
  Vercel (Domains → marialunares.com → DNS Records).
- **Newsletter:** `KIT_API_KEY` and `KIT_FORM_ID` are set in Vercel for Production and Preview.
  Copy `.env.example` to `.env.local` to test the signup locally.
- See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#environment).

## Deeper docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — pages, data flow, integrations, i18n, deployment.
- [docs/DESIGN.md](docs/DESIGN.md) — brand & visual system.
- [docs/AUDIT.md](docs/AUDIT.md) — UX & performance audit + status of recommendations.
- [docs/ASSETS.md](docs/ASSETS.md) — media inventory & optimization pipeline.
- [docs/CARRITO.md](docs/CARRITO.md) — compra de varios releases a la vez: análisis y decisión (aparcado).
- [docs/TIENDA.md](docs/TIENDA.md) — la tienda de artículos físicos (Printful): **bloqueada**, decisión pendiente.
