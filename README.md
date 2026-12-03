# 💚 Mis Gastos — PWA de control de gastos 100% offline

Aplicación web instalable para llevar el control de tus ingresos y gastos sin depender de internet ni de un servidor. Todos los datos viven en el `localStorage` de tu dispositivo: no hay cuentas, no hay backend y nada sale de tu teléfono.

Incluye un presupuesto límite con barra de progreso y una **notificación nativa cuando consumes el 80 %** de ese presupuesto (enviada desde el Service Worker).

---

## ✨ Características

- **Presupuesto configurable** con validación y recálculo instantáneo.
- **Registro de ingresos y gastos** con concepto, monto en MXN y categorías según el tipo de movimiento.
- **Resumen financiero**: saldo disponible, total de ingresos, total de egresos y porcentaje consumido.
- **Barra de progreso** con estados visuales: normal, advertencia (≥ 60 %) y peligro (≥ 80 %).
- **Alertas de presupuesto**:
  - Toast informativo al registrar el movimiento que cruza el 80 %.
  - Notificación nativa del sistema vía Service Worker (se dispara una sola vez por ciclo).
  - Botón para solicitar permiso y enviar una notificación de prueba.
- **Toasts** con variantes (éxito, error, aviso, info), animación de entrada/salida y cierre automático a los 3 segundos.
- **Funciona sin conexión** gracias a un Service Worker escrito a mano (`public/sw.js`): precache del app shell, *network-first* para navegación y *cache-first* para assets.
- **Indicador de conexión** en línea / sin conexión con aviso al cambiar de estado.
- **Instalable** en Android, escritorio (Chrome/Edge) y iPhone/iPad (instrucciones guiadas de “Compartir → Agregar a inicio”).
- **Tema claro y oscuro automático** según la preferencia del sistema.
- **100 % local**: sin servidor, sin base de datos, sin llamadas de red para guardar datos.

---

## 🧱 Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js `16.5` (App Router, Turbopack) |
| Lenguaje | TypeScript en modo `strict` |
| Estilos | Tailwind CSS `4.3` |
| Iconos | `lucide-react` |
| Persistencia | `localStorage` (sin backend) |
| PWA | `public/sw.js` + `app/manifest.ts` (sin librerías tipo `next-pwa`) |
| Pruebas | Vitest |

---

## 🚀 Desarrollo local

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

> El Service Worker **solo se registra en producción**. Para probar el modo offline y las notificaciones usa el build de producción:

```bash
npm run build
npm start
```

---

## 🧪 Pruebas y calidad

```bash
npm run test       # pruebas unitarias con Vitest
npm run test:watch # modo interactivo
npm run typecheck  # TypeScript sin emitir
npm run lint       # ESLint
```

Las pruebas cubren la lógica pura del dominio:

- `calculateSummary`: totales, saldo, porcentaje y manejo de centavos.
- `validateTransactionInput`: normalización, montos, longitudes y categorías válidas.
- `getBudgetLevel`: umbrales de color.
- `shouldTriggerAlert`: el aviso del 80 % se dispara una sola vez.
- `sanitizeFinanceState`: recuperación defensiva de datos corruptos del `localStorage`.
- Formato de moneda/fecha y textos de la notificación nativa.

---

## 📁 Estructura

```
src/
├─ app/
│  ├─ layout.tsx          # Metadatos, viewport, shell
│  ├─ page.tsx            # Dashboard + skeleton de hidratación
│  ├─ manifest.ts         # Manifest PWA
│  ├─ globals.css         # Tailwind, animaciones, dark mode
│  └─ icon.png            # Icono de la app (generado)
├─ components/            # UI del dashboard
├─ context/
│  ├─ FinanceContext.tsx  # Estado, CRUD y persistencia
│  └─ ToastContext.tsx    # Ciclo de vida de los toasts
├─ hooks/                 # localStorage, conexión, instalación, notificaciones
└─ lib/                   # Lógica pura, tipos, formato y helpers
public/
├─ sw.js                  # Service Worker manual
├─ offline.html           # Fallback sin conexión
└─ icons/                 # Iconos PWA (generados)
scripts/
└─ generate-icons.mjs     # Generación de iconos con sharp
```

### Regenerar iconos

```bash
npm run icons
```

Genera `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` y `src/app/icon.png` a partir de un SVG propio.

---

## 🔔 Cómo funcionan las notificaciones

1. La persona pulsa **“Activar alertas de presupuesto”** y concede el permiso.
2. Al registrar un gasto, si el porcentaje consumido alcanza o supera el **80 %** y aún no se avisó en este ciclo, la app envía un mensaje `BUDGET_ALERT` al Service Worker.
3. El Service Worker muestra la notificación:
   - **< 100 %**: “Has consumido el N% de tu presupuesto. Te quedan $X.”
   - **≥ 100 %**: “Has superado tu presupuesto por $X. Gastado: $Y de $Z.”
4. El aviso se reinicia cuando el porcentaje vuelve a bajar del 80 % o se actualiza el presupuesto.
5. Al tocar la notificación se enfoca la app (o se abre si estaba cerrada).

> Nota: el permiso de notificaciones requiere HTTPS (o `localhost`). En Render el sitio se sirve por HTTPS, así que funciona directamente.

---

## ☁️ Despliegue en Render

El repositorio incluye `render.yaml` para desplegar como **Web Service** de Node con `plan: free`.

### Opción A — Blueprint (recomendado)

1. Entra a <https://dashboard.render.com/select-repo?type=blueprint> y conecta tu cuenta de GitHub.
2. Selecciona el repositorio `gastos-pwa`.
3. Render detecta `render.yaml` y propone el servicio `gastos-pwa`. Pulsa **Apply**.
4. Espera el primer build (`npm ci && npm run build`) y abre la URL `https://gastos-pwa.onrender.com`.

### Opción B — Manual

1. **New → Web Service** y conecta el repositorio.
2. Configura:
   - **Runtime**: Node
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/`
3. En *Environment* agrega `NODE_VERSION` = `24.22.1` (o deja que Render use la versión de `.node-version`).
4. Pulsa **Create Web Service**.

### Consideraciones del plan gratuito

- El servicio se suspende tras un periodo de inactividad y tarda unos segundos en despertar.
- Como los datos son locales al navegador, cada dispositivo/navegador mantiene su propia cartera: no se sincroniza entre dispositivos. Esto es intencional.

---

## 📱 Cómo instalar la app

- **Android / Chrome / Edge**: aparece el botón **Instalar app** en la cabecera; acéptalo.
- **iPhone / iPad (Safari)**: toca **Instalar app** y sigue las instrucciones del panel: **Compartir → Agregar a inicio**.
- **Escritorio (Chrome/Edge)**: icono de instalación en la barra de direcciones o el botón de la app.

---

## 🔐 Privacidad

- No se envían datos a ningún servidor.
- No hay analítica ni cookies de seguimiento.
- Todo se guarda en el `localStorage` del navegador bajo la clave `gastos-pwa:v1`.
- Si borras los datos del sitio, pierdes tu cartera: no hay copia en la nube.

---

## 📜 Scripts disponibles

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Chequeo de tipos |
| `npm run test` | Pruebas unitarias |
| `npm run test:watch` | Pruebas en modo watch |
| `npm run icons` | Regenera los iconos PWA |

---

Hecho con cariño para llevar las cuentas claras, incluso sin señal. 💚
