# Actualización de dependencias

Fecha de ejecución: 2 de noviembre de 2026, America/Santo_Domingo. Versiones contrastadas con el registro npm durante la sesión; `latest` cambia con el tiempo y no equivale automáticamente a compatible.

## Cambios principales

| Dependencia | Antes | Instalada |
| --- | --- | --- |
| Astro | 7.1.0 | 7.4.5 |
| @astrojs/react | 6.0.1 | 7.1.2 |
| React / React DOM | 18.3.1 | 19.3.1 |
| @types/react / react-dom | 18.3.23 / 18.3.7 | 19.3.0 / 19.3.0 |
| Tailwind / @tailwindcss/vite | 4.1.11 | 4.3.4 |
| GSAP | 3.13.0 | 3.15.0 |
| Framer Motion | 11.18.2 | 14.9.0 |
| Lucide React | 0.453.0 | 1.66.0 |
| Sonner | 1.7.4 | 2.0.8 |
| tailwind-merge | 2.6.0 | 3.7.0 |
| TypeScript | 5.9.2 | 6.0.3 |
| @astrojs/check | 0.9.9 | 0.9.12 |
| @astrojs/sitemap | 3.7.3 | 3.7.4 |
| astro-icon | 1.1.5 | 1.2.0 |
| Radix Avatar / Dialog / Toast | 1.1.10 / 1.1.14 / 1.2.14 | 1.3.1 / 1.3.1 / 1.3.1 |
| Radix Slot | 1.2.3 | 1.5.0 |
| @iconify-json/logos | 1.2.5 | 1.2.18 |
| @iconify-json/simple-icons | 1.2.46 | 1.2.101 |
| @tailwindcss/typography | 0.5.16 | 0.5.20 |

El resto conservó su versión cuando el registro no ofreció una actualización estable resoluble. La consulta de `pnpm outdated` tras la actualización general solo devolvió TypeScript. Una comprobación directa encontró además Astro 7.4.5 y Tailwind 4.3.4: se instalaron explícitamente y se repitieron build y auditoría. pnpm registró exclusiones por versión exacta para la antigüedad mínima de estas publicaciones recientes, sin desactivar la política global. El lockfile registra las versiones validadas.

## Compatibilidad y limpieza

- TypeScript 7.0.2 estaba publicado, pero `@astrojs/check@0.9.12` declara peer `^5.0.0 || ^6.0.0`. Se eligió 6.0.3; no se oculta el conflicto para instalar 7.
- Se retiró `@astrojs/tailwind`, que corresponde a Tailwind 3 y no estaba en la configuración. Ya se usa el plugin de Vite de Tailwind 4.
- Se retiró Vite 6 como dependencia directa; Astro administra su versión compatible de Vite 8.
- Herramientas de comprobación y tipos se movieron a devDependencies. Se declaró Node >=22.23.4 y pnpm >=11.5.2, con packageManager pnpm@11.5.2 para reproducibilidad. No se actualizó el Node global del equipo.
- Lucide dejó de exportar las marcas Github y Linkedin usadas por el sitio. Se conservaron mediante dos componentes SVG locales derivados del conjunto MDI instalado, con procedencia en el archivo. En BentoSection solo se cambió el import necesario, preservando el cambio previo del propietario.
- Se migró React.ElementRef a ComponentRef, los validadores URL de Zod a z.url() y se retiró baseUrl obsoleto de TypeScript, manteniendo aliases relativos.
- La integración React tiene un peer opcional de oxc; no se añadió una dependencia raíz incompatible con el plugin React de Vite. El build y la carga local funcionaron con la resolución normal.
- Una auditoría encontró GHSA-rj75-hqrm-r3gf en postcss-selector-parser 6.0.10, dependencia de Typography. Se añadió un override acotado a esa relación a ^6.1.5 y se repitieron instalación, build y auditoría.
- CI instala pnpm y usa el lockfile con `--frozen-lockfile`, en vez de instalar con npm sin su lockfile. Se fijó Node 24 para CI. No se ejecutaron GitHub Actions ni el despliegue Deno.

## Verificaciones realizadas

| Comprobación | Resultado |
| --- | --- |
| Build anterior | 10 páginas, sin errores de tipos; 25 hints |
| pnpm install --frozen-lockfile después de migrar | Correcto |
| pnpm build final | 10 páginas, cero errores y warnings; quedan hints de código anterior |
| pnpm audit final | Cero vulnerabilidades reportadas |
| Rutas e imágenes locales en el HTML generado | 10 páginas examinadas, ningún destino local inexistente encontrado en src/href |
| Inicio en navegador | Carga correcta después de reiniciar servidor; imágenes cargadas y sin overflow horizontal en captura de escritorio |
| Consola | Persisten avisos GSAP sobre selectores sin objetivos, registrados como deuda de reconstrucción |
| pnpm peers check | Sigue reportando Tailwind en Typography y Animate aunque sus rangos declarados admiten 4.3.4; `pnpm why tailwindcss` confirmó una sola versión compartida durante la migración. No se ocultó el diagnóstico. |

Límites: no es una suite E2E ni una auditoría completa de accesibilidad. No se envió el formulario real; se corrigió su manejo de errores por inspección y compilación. La comprobación estática de recursos no valida disponibilidad de URLs externas ni reproduce los flujos del usuario. Las pruebas móviles y de navegación repetida siguen pendientes para la reconstrucción.

## Fuentes técnicas

- [Guía oficial Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/).
- [Integración React de Astro](https://docs.astro.build/en/guides/integrations-guide/react/).
- [Migración oficial React 19](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).
- [Guía oficial Tailwind 4](https://tailwindcss.com/docs/upgrade-guide).
- [Advisory de postcss-selector-parser](https://github.com/advisories/GHSA-rj75-hqrm-r3gf).
