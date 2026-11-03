# JDLSantos — portfolio

Portfolio de Jose Armando de los Santos. Astro 7, React 19 para el formulario, Archivo Variable alojada localmente y GSAP para interacciones acotadas. Genera páginas estáticas.

## Desarrollo

Node >=22.23.4 y pnpm 11.5.2.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Verificación

```sh
pnpm test
pnpm build
pnpm check:output
pnpm preview
```

Las pruebas del formulario simulan el servicio y nunca envían correos. La comprobación del output valida las páginas generadas, sus destinos locales y las dimensiones y alternativas de las imágenes.

## Organización

- `src/pages`: inicio, galería, cinco casos de estudio, sobre mí, contacto, 404 y `/design-system`.
- `src/components/system`: acciones, flechas, navegación, pie, retrato y vistas previas de proyectos.
- `src/styles/tokens.css`: roles de color para ambos temas, tipografía, espaciado y movimiento.
- `src/styles/base.css`: composiciones, componentes, estados y adaptación responsive.
- `src/scripts/site.ts`: tema, menú, filtros en URL, retrato y ciclo de montaje/desmontaje.
- `src/lib/projects.ts`: selección y orden de proyectos publicados, resolución de portadas y resúmenes editoriales.
- `src/content/projects`: documentación Markdown de los proyectos. Los borradores no generan rutas ni se muestran en las listas.
- `src/lib/contact.ts`: contrato de entrega a Web3Forms, separado de la interfaz para poder probar los errores.

## Editar proyectos

Los proyectos mantienen sus identificadores y URLs anteriores. `featured` y `priority` determinan el orden del índice; `draft: true` excluye un proyecto. Portada y enlaces se definen en el frontmatter. Los resúmenes de inicio y decisiones del caso están centralizados en `src/lib/projects.ts`; deben mantenerse alineados con evidencia del proyecto.

El contenido Markdown usa HTML semántico y `.case-gallery` para galerías, sin clases utilitarias específicas de cada página. Al añadir imágenes, especificar `alt`, `width`, `height`, `loading="lazy"` y `decoding="async"`.

## Retrato

La versión actual conserva el retrato ilustrado del propietario y añade una variante sonriente derivada mediante generación de imagen. El botón de saludo funciona con toque o teclado; los enlaces de contacto provocan la misma respuesta. El movimiento de puntero se limita a dispositivos adecuados y se pausa fuera de pantalla. Las fotografías pueden sustituir estos dos archivos conservando encuadre y proporción.

Procedencia y prompt en `docs/assets/provenance.json` y sidecars de los medios. No se presenta la ilustración como fotografía.

## Documentación y despliegue

- [Sistema implementado](DESIGN.md).
- [Producto y decisiones pendientes](PRODUCT.md).
- [Resultado de implementación y verificación](docs/implementation.md).
- [Investigación previa](docs/portfolio-analysis.md).
- [Compatibilidad de dependencias](docs/dependency-upgrade.md).
- [Hosting y sustitución del antiguo pipeline](docs/hosting.md).

La compilación se genera en `dist/`. CI valida pruebas y build; no publica automáticamente. Deno Deploy Classic fue retirado y la publicación requiere identificar la aplicación migrada. No se necesitan variables privadas para compilar. Web3Forms conserva su clave pública de acceso del formulario anterior.

Las implementaciones anteriores de componentes y estilos permanecen fuera del árbol de imports de las nuevas páginas, incluyendo BentoSection con los cambios previos del propietario. No se entregan en los bundles de estas páginas; retirarlas es una limpieza posterior que no condiciona el funcionamiento del nuevo sistema.

Avatar 3D: reconstrucción local, rig y validación en [docs/avatar-3d.md](docs/avatar-3d.md). Los pesos de ML y el entorno Python no se necesitan para ejecutar ni desplegar el portfolio.

El servidor de desarrollo queda expuesto en la red local en el puerto 4321 (`server.host: 0.0.0.0`). Usa desde el móvil la dirección Network correspondiente al Wi-Fi que muestra Astro.
