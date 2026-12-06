# Sky Corre

Juego arcade protagonizado por **Sky** (French Poodle blanca) y su manada de amigos perritos. Funciona **100 % en el navegador** (sin servidores, sin claves ni internet requerido) y guarda los jugadores y puntajes localmente en cada dispositivo.

## 1. Jugar de forma local en tu computadora (sin instalar nada)

Solo haz **doble clic** en cualquiera de estos archivos al descomprimir la carpeta:

- **`SkyCorre-Local.html`**: versión autónoma todo-en-uno lista para abrir directo en Chrome, Edge o Firefox sin servidor ni internet.
- **`index.html`**: si lo abres desde tu carpeta local, redirige automáticamente a `SkyCorre-Local.html`.

## 2. Subir gratis a GitHub Pages público

Tienes dos formas muy fáciles (sin instalar Node.js en tu computadora):

### Opción A: Usando la carpeta ya compilada `docs/` (Más directa)

1. Crea un repositorio **público** en GitHub (por ejemplo `sky-corre`).
2. Sube toda esta carpeta al repositorio (asegúrate de incluir la carpeta **`docs/`**).
3. En GitHub entra a **Settings → Pages**.
4. En **Source**, selecciona **Deploy from a branch**.
5. Elige rama **`main`** y carpeta **`/docs`**, y presiona **Save**.
6. En ~1 minuto tendrás tu enlace público (por ejemplo `https://tu-usuario.github.io/sky-corre/`).

### Opción B: Con GitHub Actions automático

Si en **Settings → Pages → Source** eliges **GitHub Actions**, el archivo `.github/workflows/deploy-pages.yml` compilará y publicará automáticamente cualquier cambio que subas a la rama `main`.

## 3. Si modificas el código fuente

```bash
npm install
npm run dev          # Probar en http://localhost:3000
npm run build:pages  # Regenerar docs/ y SkyCorre-Local.html
```
