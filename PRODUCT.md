# JDLSantos — producto

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Reclutadores, equipos técnicos y posibles clientes que quieren evaluar el trabajo de Jose Armando de los Santos y contactarlo. Ambos objetivos fueron confirmados por el propietario.

## Product Purpose

Mostrar trabajo y personalidad; facilitar oportunidades de empleo y encargos. La experiencia debe permitir entender qué construye Jose, explorar proyectos reales y encontrar una forma clara de contacto.

## Capabilities and Constraints

Proyecto existente en Astro, React y Tailwind; páginas de inicio, proyectos, detalle, sobre mí, contacto y 404. Contenido de proyectos en Markdown con Content Collections. Actualizar dependencias compatibles antes de reconstruir la interfaz. Reinicio visual autorizado: las reglas estéticas anteriores no son vinculantes. Conservar datos y destinos reales, sin inventar resultados.

## Brand Commitments

Nombre público: JDLSantos / Jose Armando de los Santos. Español en el sitio actual. Referencias indicadas: https://www.poulo.site/, https://www.graphicaljerry.design/ y https://www.evekayser.com.br/. El propietario quiere distribución cuidada, animaciones fluidas y transiciones con sentido, sin saturación. Confirmó un retrato suyo con distintas expresiones para la interacción del personaje. Tras recibir el análisis autorizó la reconstrucción completa. Se adoptó la dirección de estudio de retrato documentada en `docs/build-direction.md`: presentación personal, trabajo temprano y lectura editorial. El sistema construido se registra en `DESIGN.md`.

## Evidence on Hand

Cinco proyectos en `src/content/projects`: Campus UNAPEC, Agua Lily escritorio, gestión y web, y ERP Clean Architecture API. Capturas en `public/images/projects` y portadas en `public/assets/projects`. Retrato ilustrado existente en `public/assets/profile.webp`; variante sonriente anterior en `public/assets/portrait-smile.webp`. La referencia vigente, `public/assets/portrait-jose.webp`, se generó combinando el estilo del avatar ilustrado original con fotografías suministradas por Jose para aproximar sus rizos, barba y proporciones. El avatar es ahora una reconstrucción volumétrica local con TripoSR, texturas horneadas y rig de cuello, renderizada con Three.js. El GLB está en `public/assets/models`; no se usan fotos por dirección. Ver `docs/avatar-3d.md` para procedencia y límites de fidelidad. No se han verificado métricas de impacto, testimonios ni nuevas fechas; el contenido de los casos conserva los datos anteriores sin convertirlos en nuevas afirmaciones destacadas. Procedencia de medios en `docs/assets/provenance.json`.

## Product Principles

- El trabajo real demuestra la capacidad antes que una lista de tecnologías.
- La personalidad acompaña la exploración sin interrumpirla.
- El personaje debe verse como un avatar 3D ilustrado, con parecido a Jose. Mantener el carácter del avatar original; evitar una apariencia fotográfica o de escaneo facial.
- La navegación y el contenido funcionan sin depender de animaciones o hover.
- El sistema compartido mantiene coherencia entre inicio y casos de estudio.

## Open decisions

Idioma adicional, disponibilidad laboral actual, métricas demostrables y material fotográfico para sustituir la ilustración si el propietario lo desea. La implementación usa la ilustración existente y una expresión generada; no representa una fotografía. La publicación necesita identificar la aplicación del hosting actual: ver `docs/hosting.md`.
