# 🧮 Mi Cartera — libreta financiera 100 % offline

Aplicación web instalable para llevar el control de tus ingresos y gastos sin depender de internet ni de un servidor. Todos los datos viven en el `localStorage` de tu dispositivo: no hay cuentas, no hay backend y nada sale de tu teléfono.

La identidad visual está inspirada en un **ábaco**: verde esmeralda profundo, ámbar, arcilla y papel cálido, con tipografía editorial (Fraunces) para las cifras y una interfaz Manrope clara y táctil.

Incluye un presupuesto límite con anillo de progreso y una **notificación nativa al consumir el 80 %** de ese presupuesto (enviada desde el Service Worker).

## 📸 Capturas

| Resumen · móvil | Análisis · móvil | Resumen · escritorio |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-resumen.png" width="240" alt="Vista de resumen en móvil" /> | <img src="docs/screenshots/mobile-analisis.png" width="240" alt="Vista de análisis en móvil" /> | <img src="docs/screenshots/desktop-resumen.png" width="480" alt="Vista de resumen en escritorio" /> |

| Resumen · oscuro | Ajustes · escritorio | Análisis · oscuro |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-resumen-dark.png" width="240" alt="Vista de resumen en tema oscuro" /> | <img src="docs/screenshots/desktop-ajustes.png" width="480" alt="Vista de ajustes en escritorio" /> | <img src="docs/screenshots/desktop-analisis-dark.png" width="480" alt="Vista de análisis en tema oscuro" /> |

| Movimientos · móvil | Resumen · tablet |
| --- | --- |
| <img src="docs/screenshots/mobile-movimientos.png" width="240" alt="Vista de movimientos en móvil" /> | <img src="docs/screenshots/tablet-resumen.png" width="420" alt="Vista de resumen en tablet" /> |

---

## ✨ Características

### Cuatro vistas pensadas para cada tarea

| Vista | Para qué sirve |
| --- | --- |
| **Resumen** | Saldo, ingresos, egresos, presupuesto, mini-tendencia, reparto por categoría y últimos movimientos. |
| **Movimientos** | Historial agrupado por día, búsqueda por concepto o categoría y filtros Todos / Gastos / Ingresos. |
| **Análisis** | Promedio diario, días que rinde el presupuesto, categoría más fuerte, flujo diario (7 / 30 días), dona y ranking. |
| **Ajustes** | Editar presupuesto, activar alertas, instalar la app, exportar CSV y borrar el historial con confirmación. |

### Interfaz y experiencia

- **Diseño responsive real**: barra superior + pestañas inferiores con botón central en móvil; barra lateral fija en escritorio; rejillas que se recomponen en tablet.
- **Tema claro y oscuro automático** según `prefers-color-scheme`, con tokens CSS compartidos.
- **Gráficas hechas a mano** en SVG/CSS, sin librerías de charts:
  - Anillo animado de presupuesto.
  - Dona interactiva de gastos por categoría (toca una porción o una categoría para resaltarla).
  - Barras diarias con cambio de métrica (gastos / ingresos / neto).
  - *Sparkline* del saldo acumulado.
  - Ranking de categorías con barras proporcionales.
- **Hoja de registro global** desde cualquier vista: tipo, monto, concepto y chips de categoría, con montos rápidos.
- **Cifras animadas** al cambiar el saldo y respeto por `prefers-reduced-motion`.
- **Estados vacíos y de carga** cuidados, sin saltos de hidratación.

### Dinero y presupuesto

- **Presupuesto configurable** con validación y recálculo instantáneo.
- **Registro de ingresos y gastos** con concepto, monto en MXN y categorías según el tipo de movimiento.
- **Alertas de presupuesto**:
  - Toast al registrar el movimiento que cruza el 80 %.
  - Notificación nativa del sistema vía Service Worker (una sola vez por ciclo).
  - Alerta distinta cuando se supera el 100 %.
  - Botón para solicitar permiso y enviar una notificación de prueba.
- **Exportación CSV** compatible con Excel y Google Sheets (UTF-8 con BOM, escape correcto de comas y comillas).
- **Borrado seguro del historial**: confirmación en dos pasos; el presupuesto se conserva.

### PWA y privacidad

- **Funciona sin conexión** con un Service Worker escrito a mano (`public/sw.js`): precache del app shell, *network-first* para navegación, *cache-first* para assets y fallback `offline.html`.
- **Instalable** en Android, escritorio (Chrome/Edge) e iPhone/iPad con instrucciones guiadas.
- **Indicador de conexión** en línea / sin conexión con aviso al cambiar de estado.
- **Toasts** con variantes (éxito, error, aviso, info), animación y cierre a los 3 segundos.
- **100 % local**: sin servidor, sin base de datos, sin analítica ni llamadas de red para guardar datos.

---

## 🧱 Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js `16.5` (App Router, Turbopack) |
| Lenguaje | TypeScript en modo `strict` |
| Estilos | Tailwind CSS `4.3` + tokens CSS propios |
| Tipografía | Fraunces (display) + Manrope (UI) vía `next/font` |
| Iconos | `lucide-react` |
| Persistencia | `localStorage` (sin backend) |
| PWA | `public/sw.js` + `app/manifest.ts` (sin `next-pwa`) |
| Pruebas | Vitest |
| Iconos de app | `sharp` a partir de un SVG propio |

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
npm run build      # build de producción
```

Las pruebas cubren la lógica pura del dominio y las utilidades nuevas:

- `calculateSummary`: totales, saldo, porcentaje y manejo de centavos.
- `validateTransactionInput`: normalización, montos, longitudes y categorías válidas.
- `getBudgetLevel`: umbrales de color.
- `shouldTriggerAlert`: el aviso del 80 % se dispara una sola vez.
- `sanitizeFinanceState`: recuperación defensiva de datos corruptos del `localStorage`.
- `getExpenseBreakdown`, `getDailySeries`, `getBalanceSeries` y `getSpendingInsights`: agregados con precisión de centavos.
- `transactionsToCsv`: BOM, orden, escape de comas/comillas y tipos legibles.
- Formato de moneda/fecha corta/hora y textos de la notificación nativa.

---

## 📁 Estructura

```
src/
├─ app/
│  ├─ layout.tsx           # Metadatos, fuentes, viewport, shell
│  ├─ page.tsx             # Dashboard + skeleton de hidratación
│  ├─ manifest.ts          # Manifest PWA
│  ├─ globals.css          # Tokens, componentes, animaciones, responsive
│  └─ icon.png             # Icono de la app (generado)
├─ components/
│  ├─ charts/              # BudgetRing, CategoryDonut, DailyBars,
│  │                       # BalanceSparkline, TopCategories
│  ├─ dashboard/           # Dashboard, Sidebar, MobileHeader,
│  │                       # MobileTabBar, MovementSheet, nav-items
│  └─ views/               # Overview, Movements, Analytics, Settings
├─ context/
│  ├─ FinanceContext.tsx   # Estado, CRUD y persistencia
│  └─ ToastContext.tsx     # Ciclo de vida de los toasts
├─ hooks/                  # localStorage, conexión, instalación,
│                          # notificaciones y números animados
└─ lib/                    # Lógica pura: finanzas, analytics, CSV,
                           # formato, categorías, tipos y constantes
public/
├─ logo-abaco.svg          # Marca de la app
├─ sw.js                   # Service Worker manual
├─ offline.html            # Fallback sin conexión
└─ icons/                  # Iconos PWA (generados)
scripts/
└─ generate-icons.mjs      # Generación de iconos con sharp
```

### Regenerar iconos

```bash
npm run icons
```

Genera `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` y `src/app/icon.png` a partir de `public/logo-abaco.svg`. Los iconos maskable y de Apple se componen sobre fondo esmeralda a sangre para que se vean bien en cualquier lanzador.

---

## 🔔 Cómo funcionan las notificaciones

1. La persona pulsa **“Activar alertas de presupuesto”** y concede el permiso.
2. Al registrar un gasto, si el porcentaje consumido alcanza o supera el **80 %** y aún no se avisó en este ciclo, la app envía un mensaje `BUDGET_ALERT` al Service Worker.
3. El Service Worker muestra la notificación:
   - **< 100 %**: “Has consumido el N % de tu presupuesto. Te quedan $X.”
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

- **Android / Chrome / Edge**: aparece el botón **Instalar app** en la interfaz; acéptalo.
- **iPhone / iPad (Safari)**: toca **Instalar app** y sigue las instrucciones del panel: **Compartir → Añadir a pantalla de inicio**.
- **Escritorio (Chrome/Edge)**: icono de instalación en la barra de direcciones o el botón de la app.

---

## 🔐 Privacidad

- No se envían datos a ningún servidor.
- No hay analítica ni cookies de seguimiento.
- Todo se guarda en el `localStorage` del navegador bajo la clave `gastos-pwa:v1`.
- El CSV se genera en memoria y se descarga directamente: no pasa por ninguna red.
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

Hecho con cariño para llevar las cuentas claras, incluso sin señal. 🧮
