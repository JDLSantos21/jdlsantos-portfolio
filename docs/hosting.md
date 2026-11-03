# Hosting y CI

El portfolio genera un sitio estático en `dist/`. No requiere un servidor de Astro para ejecutar sus páginas. El formulario conserva el proveedor Web3Forms.

El workflow anterior usaba `denoland/deployctl` y una entrada inexistente `dist/server/entry.mjs`. Además, la documentación oficial anuncia la retirada de Deno Deploy Classic el 20 de julio de 2026. No se ha intentado publicar en esa plataforma.

Se sustituyó el workflow roto por `.github/workflows/validate.yml`: instalación reproducible, pruebas sin envíos reales y compilación de todas las páginas en Node 24. No solicita permisos de despliegue ni publica por cada pull request.

Para publicar en el Deno Deploy actual hace falta identificar la organización y aplicación migradas, además de su configuración de dominio. Allí el proyecto debe configurarse como estático: instalación `pnpm install --frozen-lockfile`, build `pnpm build`, directorio `dist`, fallback SPA desactivado. Las rutas son páginas Astro con su propio `index.html`; la página de error es `404.html`.

Referencias: [retirada de Classic y deployctl](https://docs.deno.com/deploy/classic/deployctl/), [configuración de aplicaciones en Deno Deploy](https://docs.deno.com/deploy/getting_started/). La publicación queda pendiente; este trabajo se entrega en el repositorio y en la vista local.
