<div align="center">

<img src="public/icon-192.png" alt="FM WALLET" width="96" height="96" />

# FM WALLET

**Billetera virtual para controlar ingresos, gastos, presupuestos y metas de ahorro.**

[Ver la app en vivo](https://wallet-chi-black.vercel.app)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white&labelColor=0a0709)
![Vite](https://img.shields.io/badge/Vite-7-8b5cf6?logo=vite&logoColor=white&labelColor=0a0709)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-e5254a?logo=firebase&logoColor=white&labelColor=0a0709)
![ECharts](https://img.shields.io/badge/ECharts-6-34d399?labelColor=0a0709)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-white?logo=vercel&labelColor=0a0709)

<img src="screenshots/01-inicio-escritorio.png" alt="Inicio de FM WALLET" width="880" />

</div>

---

## Qué es

FM WALLET es una aplicación web para llevar las finanzas personales en pesos argentinos. Se inicia sesión con Google, se cargan ingresos y gastos, y la app los convierte en saldo, gráficos, presupuestos y metas de ahorro. Los datos de cada usuario se guardan en su propio espacio de Firestore.

## Funcionalidades

| Módulo | Qué hace |
| --- | --- |
| **Inicio** | Saldo del mes con ingresos y gastos, porcentaje ahorrado, gráfico de saldo acumulado por día, gastos por categoría, presupuestos y metas, y últimos movimientos. Botón para ocultar los montos. |
| **Movimientos** | Historial agrupado por día, con búsqueda, filtro por tipo, selector de mes y eliminación con confirmación. Exporta el mes a **CSV** o **PDF**. |
| **Nuevo movimiento** | Alta de ingresos y gastos con monto, categoría con íconos, fecha y nota. |
| **Planificar** | **Presupuestos** mensuales por categoría con barras de progreso y alertas al acercarse o superar el tope. **Metas de ahorro** con aportes y porcentaje de avance. |
| **Análisis** | Comparación del mes contra el anterior (ingresos, gastos, balance y variación por categoría) y resumen anual con gráfico de barras. |
| **Ajustes** | Datos de la cuenta, recomendaciones de seguridad y cierre de sesión. |

Todo el selector de fechas trabaja por mes, y la interfaz es responsive: barra lateral en escritorio y barra inferior en celular.

## Capturas

<table>
  <tr>
    <td width="50%"><img src="screenshots/02-movimientos.png" alt="Movimientos" /><br /><sub><b>Movimientos</b>: búsqueda, filtros y exportación.</sub></td>
    <td width="50%"><img src="screenshots/04-presupuestos.png" alt="Presupuestos" /><br /><sub><b>Presupuestos</b>: límite por categoría y estado del mes.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/05-metas-de-ahorro.png" alt="Metas de ahorro" /><br /><sub><b>Metas de ahorro</b>: aportes y avance.</sub></td>
    <td width="50%"><img src="screenshots/06-analisis.png" alt="Análisis" /><br /><sub><b>Análisis</b>: mes contra mes y resumen anual.</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="30%"><img src="screenshots/08-inicio-movil.png" alt="Inicio en celular" /><br /><sub><b>Inicio en celular</b></sub></td>
    <td width="70%"><img src="screenshots/00-login.png" alt="Inicio de sesión" /><br /><sub><b>Inicio de sesión</b> con Google.</sub></td>
  </tr>
</table>

## Tecnologías

- **React 19** y **React Router 7**, con carga de páginas bajo demanda.
- **Vite 7** como herramienta de desarrollo y empaquetado.
- **Firebase**: Authentication (Google) y Firestore.
- **Apache ECharts 6**, importado de forma modular y cargado solo cuando una pantalla lo necesita.
- **CSS propio** con variables de diseño, sin librerías de componentes. Tipografías Sora y Figtree.
- **Vercel** para el despliegue.

## Instalación local

Requisitos: Node.js 20 o superior y un proyecto de Firebase con Authentication (Google) y Firestore habilitados.

```bash
git clone https://github.com/nm1davi/wallet.git
cd wallet
npm install
```

Copiá `.env.example` como `.env` y completalo con las credenciales de tu proyecto de Firebase (el archivo `.env` está ignorado por Git):

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Y levantá el proyecto:

```bash
npm run dev
```

### Modo demo

Con `npm run dev` podés abrir `http://localhost:5173/?demo` para recorrer toda la interfaz sin iniciar sesión y sin tocar Firestore. Usa datos de ejemplo en memoria. Este modo no existe en producción.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Compilación de producción en `dist/`. |
| `npm run preview` | Sirve la compilación para revisarla. |
| `npm run lint` | Revisión de código con ESLint. |

## Datos en Firestore

Todo cuelga del usuario autenticado:

```
users/{uid}/movimientos/{id}        tipo, monto, categoría, nota, fecha
users/{uid}/planes/presupuestos     { [categoría]: límite mensual }
users/{uid}/metas/{id}              nombre, objetivo, ahorrado
```

Reglas de seguridad recomendadas: cada usuario accede solo a su propio espacio.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## Estructura del proyecto

```
src/
├── app/            Rutas y carga bajo demanda
├── components/     Interfaz compartida: layout, íconos, gráficos, diálogos, toasts
├── context/        Sesión del usuario
├── firebase/       Acceso a Firestore (movimientos, presupuestos y metas)
├── hooks/          Carga y actualización de datos
├── lib/            Formato de montos y fechas, categorías, exportación
├── pages/          Inicio, Movimientos, Nuevo, Planificar, Análisis, Ajustes y Login
├── styles/         Variables de diseño y estilos globales
└── utils/          Cálculos de totales, categorías y series de gráficos
```

## Despliegue

El proyecto se despliega en Vercel. Cada push a `main` genera un nuevo despliegue. Las variables `VITE_FIREBASE_*` se configuran en el panel de Vercel y el dominio de la app debe estar autorizado en Firebase Authentication. `vercel.json` redirige todas las rutas a `index.html` para que funcione el enrutado del lado del cliente.

## Próximos pasos

- Edición de movimientos existentes.
- Categorías personalizadas.
- Movimientos recurrentes.
