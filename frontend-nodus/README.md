# Frontend Nodus

## Descripción general

El frontend de Nodus es una aplicación web SPA construida con React y Vite. Está diseñada para gestionar finanzas personales con:

- autenticación segura con JWT
- control de cuentas y saldos
- registro y análisis de transacciones
- gestión de categorías y deudas
- contactos financieros
- asistente IA
- tema claro/oscuro

## Arquitectura

- `src/App.jsx`: define la navegación principal y las rutas públicas y protegidas.
- `src/layouts/AppLayout.jsx`: layout principal para usuarios autenticados, con sidebar, topbar y contenido.
- `src/layouts/AuthLayout.jsx`: layout para login/registro/recuperar contraseña.
- `src/pages/`: contiene cada pantalla de la aplicación.
- `src/api/`: configuraciones de Axios y endpoints hacia el backend.
- `src/stores/`: estado global usando Zustand.
- `src/components/ui/`: componentes reutilizables de UI.
- `src/features/`: funciones específicas como el modal de transacción.

## Estado y temas

- `authStore.js`: guarda el usuario, `accessToken` y `refreshToken`.
- `themeStore.js`: controla tema claro/oscuro y sincroniza con el sistema.
- El estado de sesión y tema se persisten en el navegador.

## Comunicación con el backend

- `src/api/axios.js`: configura la base URL y agrega el `Authorization` con token.
- Maneja refresh token en caso de expiración del `accessToken`.
- `src/api/endpoints/auth.js`: define las llamadas de autenticación (`login`, `register`, `refresh`, `logout`).

## Flujo de navegación

- Rutas públicas: `/login`, `/registro`, `/recuperar-password`.
- Rutas privadas: `/dashboard`, `/cuentas`, `/transacciones`, `/categorias`, `/deudas`, `/deudas/:id`, `/contactos`, `/ai`, `/configuracion`.
- Se usan `ProtectedRoute` y `PublicRoute` para redirigir según el estado de sesión.

## Funcionalidades clave

- Dashboard con KPIs: saldo total, ingresos, gastos y deudas activas.
- Gráficas con `recharts` para gastos por categoría e ingresos vs gastos.
- Formularios validados con `react-hook-form` y `zod`.
- Modo oscuro / claro con toggle en el sidebar.
- Logout y manejo seguro de sesión.

## Tecnologías principales

- React 18
- Vite
- Tailwind CSS
- React Router DOM
- React Query
- Zustand
- Axios
- Recharts
- Zod

## Cómo usarlo

1. Configura `VITE_API_URL` en `.env` apuntando al backend.
2. Ejecuta `npm install`.
3. Usa `npm run dev` para iniciar la aplicación.

## Resumen para presentación

Frontend Nodus es una SPA moderna que conecta con un backend para ofrecer control financiero completo. Tiene rutas protegidas, estado persistente, autenticación con tokens y una UI basada en componentes reutilizables.

## Metodologías del proyecto

### Arquitectura general

- Backend modular con `modules/{nombre}` y separación `routes` / `controller` / `service` / `schema`.
- Frontend SPA con React, rutas declaradas en `src/App.jsx` y layout separados.
- Validación de datos con `zod` y middleware de validación antes de ejecutar controladores.
- Estado persistente en frontend con `zustand` y caché de servidor con `react-query`.

### Principios y patrones

- API RESTful y endpoints bien organizados.
- Autenticación JWT con refresh token.
- Manejo de errores y seguridad con middlewares (`authMiddleware`, `errorHandler`, `helmet`).
- Axios con interceptor para refrescar tokens automáticamente cuando expira el `accessToken`.
- Componentización UI reutilizable con Tailwind CSS.

## CRUD general del proyecto

### Autenticación

- `POST /api/auth/register` → registrar usuario.
- `POST /api/auth/login` → iniciar sesión y obtener tokens.
- `POST /api/auth/refresh` → renovar token.
- `POST /api/auth/logout` → cerrar sesión.

### Usuarios

- `GET /api/usuarios/me` → obtener datos del perfil actual.
- `PUT /api/usuarios/me` → actualizar perfil.

### Cuentas

- `GET /api/cuentas` → listar cuentas.
- `POST /api/cuentas` → crear cuenta.
- `GET /api/cuentas/:id` → ver cuenta.
- `PUT /api/cuentas/:id` → actualizar cuenta.
- `DELETE /api/cuentas/:id` → eliminar cuenta.

### Categorías

- `GET /api/categorias` → listar categorías.
- `POST /api/categorias` → crear categoría.
- `PUT /api/categorias/:id` → actualizar categoría.
- `DELETE /api/categorias/:id` → eliminar categoría.

### Transacciones

- `GET /api/transacciones` → listar transacciones.
- `POST /api/transacciones` → crear transacción.
- `GET /api/transacciones/:id` → ver transacción.
- `PUT /api/transacciones/:id` → actualizar transacción.
- `DELETE /api/transacciones/:id` → eliminar transacción.

### Deudas

- `GET /api/deudas` → listar deudas.
- `POST /api/deudas` → crear deuda.
- `GET /api/deudas/:id` → ver deuda.
- `PUT /api/deudas/:id` → actualizar deuda.
- `POST /api/deudas/:id/pagos` → registrar pago de deuda.

### Contactos

- `GET /api/contactos` → listar contactos.
- `POST /api/contactos` → crear contacto.
- `GET /api/contactos/:id` → ver contacto.
- `PUT /api/contactos/:id` → actualizar contacto.
- `DELETE /api/contactos/:id` → eliminar contacto.

### Asistente IA

- `POST /api/ai/chat` → enviar una consulta al asistente de IA.

## Conclusión

El proyecto combina una API RESTful segura con un frontend moderno. El CRUD cubre cuentas, transacciones, categorías, deudas, contactos y perfil de usuario, mientras que la autenticación y los tokens gestionan la sesión segura.

