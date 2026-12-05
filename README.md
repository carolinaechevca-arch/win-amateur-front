# Win Amateur Front

Frontend de Win Amateur construido con React, TypeScript y Vite.

## Ejecutar en local

```bash
npm install
cp .env.example .env
npm run dev
```

El archivo `.env` es local y Git lo ignora. Configura allí la URL del backend:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

Abre la URL que muestra Vite, normalmente `http://localhost:5173`.

## Registro y sesión

Inicia el backend con la activación habilitada y Mailpit disponible. El formulario carga los tipos de documento del backend. Después del registro, verifica la cuenta con el código de la bandeja de Mailpit. La pantalla de activación permite reenviar el código.

El acceso a `/app` requiere iniciar sesión. El frontend conserva los tokens en la sesión de la pestaña y los renueva antes de que venzan. Al cerrar sesión, pide al backend revocar esa sesión y limpia las credenciales del navegador.

## Comandos

```bash
npm run dev      # servidor de desarrollo
npm run build    # compilación de producción
npm run lint     # análisis estático
npm run preview  # vista previa de la compilación
```
# win-amateur-front
