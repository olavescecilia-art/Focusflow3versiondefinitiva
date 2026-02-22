# Focus Flow - Guía de Inicio

¡Felicidades! Ya tienes el código de tu aplicación. Aquí tienes los pasos para ponerla en marcha en tu propia computadora y subirla a internet.

## 1. Requisitos Previos
Necesitas tener instalado **Node.js** en tu computadora. Puedes descargarlo en [nodejs.org](https://nodejs.org/).

## 2. Ejecutar en tu Computadora (Local)
1. **Descomprime el archivo ZIP** en una carpeta.
2. **Abre una terminal** (Símbolo del sistema o PowerShell en Windows, Terminal en Mac).
3. Ve a la carpeta de la app: `cd ruta/a/tu/carpeta`
4. Instala las librerías necesarias:
   ```bash
   npm install
   ```
5. Inicia la aplicación:
   ```bash
   npm run dev
   ```
6. Abre tu navegador en la dirección que te indique la terminal (normalmente `http://localhost:3000`).

## 3. Poner la App en Internet (Link Propio) - DESDE EL TELÉFONO
Como no tienes computadora, la mejor forma es usar **GitHub** y **Vercel**:

1. **Crea una cuenta en GitHub** (si no tienes una).
2. **Crea un nuevo repositorio** llamado `focus-flow`.
3. **Sube tus archivos**: Como estás en el móvil, puedes usar la web de GitHub para subir los archivos uno por uno o usar una app como "Working Copy" (iOS) o "Termux" (Android) si eres avanzado.
4. **Conecta con Vercel**:
   - Ve a [vercel.com](https://vercel.com/) e inicia sesión con GitHub.
   - Dale a **"Add New"** -> **"Project"**.
   - Selecciona tu repositorio `focus-flow`.
   - Vercel detectará que es un proyecto **Vite** automáticamente.
   - Dale a **"Deploy"**.

### ¿Por qué falló antes?
He corregido errores técnicos que impedían que Vercel leyera el proyecto correctamente (faltaban librerías de estilos y había un error de compatibilidad en la configuración). Ahora debería funcionar.

## 4. Notas Importantes
- **Datos:** Recuerda que la app guarda todo en el navegador del usuario (`localStorage`). Si cambias de navegador o borras el historial, los datos se reinician.
- **Personalización:** Puedes editar los archivos `.tsx` para cambiar colores o textos.
