# Password Analyzer 🔐

**Password Analyzer** es una aplicación web educativa que permite:

* Evaluar la fortaleza de una contraseña.
* Dar sugerencias para mejorarla.
* Consultar si la contraseña ha aparecido en filtraciones públicas (Have I Been Pwned).
* Mostrar u ocultar la contraseña con un icono de ojo.

Es ideal para aprender conceptos de ciberseguridad y desarrollo web.

---

## Requisitos

Para ejecutar este proyecto en local necesitas:

* **Visual Studio Code** (VS Code)
* Extensión **Live Server** en VS Code
* Navegador moderno (Chrome, Firefox, Edge)
* Conexión a internet (para consultar la API de Have I Been Pwned y cargar Font Awesome)

---

## Despliegue local

1. **Clonar el repositorio**

   Abre una terminal y ejecuta:

   ```bash
   git clone https://github.com/oscardavidtorres/PPS-webtesting-ciber
   ```
   o desde el repositorio de github descargandolo como zip

2. **Abrir el proyecto en Visual Studio Code**

   * Abre VS Code.
   * Selecciona `Archivo → Abrir carpeta` y elige la carpeta del proyecto.

3. **Instalar Live Server** (si no lo tienes)

   * Ve a `Extensiones` en VS Code (`Ctrl+Shift+X` o `Cmd+Shift+X`).
   * Busca `Live Server` y haz clic en `Instalar`.

4. **Ejecutar la aplicación**

   * Haz clic derecho sobre el archivo `index.html`.
   * Selecciona **Open with Live Server**.
   * Se abrirá la página en tu navegador, normalmente en `http://127.0.0.1:5500`.

5. **Usar la aplicación**

   * Escribe una contraseña en el input.
   * Haz clic en **Analizar seguridad** o pulsa `Enter`.
   * Puedes mostrar/ocultar la contraseña usando el botón del ojo.

---

## Estructura del proyecto

```
/
├─ index.html        # Página principal
├─ style.css         # Estilos de la página
├─ app.js            # Lógica de análisis de contraseñas
└─ README.md         # Este archivo
```

---

## Cómo funciona

1. **Análisis de la contraseña**

   * Se evalúa la longitud, presencia de mayúsculas, minúsculas, números y símbolos.
   * Se asigna una puntuación y un nivel: Débil, Media o Fuerte.
   * Se generan sugerencias para mejorarla.

2. **Tiempo estimado de crackeo**

   * Calcula aproximadamente cuánto tardaría un atacante en romper la contraseña por fuerza bruta.

3. **Consulta de filtraciones (HIBP)**

   * La contraseña se convierte a SHA-1 y se consulta en la API **Have I Been Pwned** usando el método k-anonymity.
   * No se envía la contraseña completa, solo parte del hash (prefijo SHA-1), para mayor privacidad.

4. **Mostrar / Ocultar contraseña**

   * Con el botón del ojo puedes alternar entre ver y ocultar la contraseña.
   * El icono cambia según el estado.

---

## Uso sin conexión de Font Awesome (opcional)

Si quieres que el proyecto funcione completamente sin depender de CDN para los iconos, puedes reemplazar la línea de Font Awesome en `index.html` por un SVG embebido dentro del botón. Por ejemplo:

```html
<button id="toggleVisibility" title="Mostrar u ocultar contraseña">
  <!-- SVG ojo -->
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
</button>
```

