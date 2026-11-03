# Reconstrucción implementada

2 de noviembre de 2026, America/Santo_Domingo.

## Resultado

Se sustituyeron las páginas públicas por una nueva experiencia editorial de estudio de retrato. El contenido real y las cinco URLs de proyectos se conservaron. La propuesta de fase uno en `design-system-proposal.md` es ahora una referencia histórica; el sistema construido se documenta en `DESIGN.md`.

El inicio conecta presentación, tres proyectos seleccionados, criterio de trabajo y una introducción personal. El índice ofrece filtros con URL compartible. Los casos muestran resumen, plataforma, estado, enlaces, contexto, decisiones, contenido técnico e índice de secciones. Contacto, sobre mí y 404 usan las mismas fundaciones. `/design-system` permite revisar componentes y estados.

## Cambios de comportamiento

- Una sola implementación de tema, con almacenamiento protegido y sincronización antes de intercambiar páginas.
- Menú móvil con dialog nativo: foco dentro del menú, Escape y devolución del foco al botón.
- Filtros anunciados mediante región de estado; URL y selección restauradas al volver del caso.
- Contenido visible antes de JavaScript; navegación alternativa para móvil sin JS. Ningún dato requiere hover para leerse.
- Retrato sonriente por defecto, cuatro poses de cabeza y mirada según el cursor, y saludo con mano levantada al pasar, enfocar o pulsar el retrato. Sin desplazamiento del busto ni botón Salúdame. Se respeta visibilidad y movimiento reducido.
- Transición compartida identificada por proyecto y limpieza de listeners, observadores y animaciones antes del intercambio del DOM.
- Imágenes con dimensiones reservadas y carga diferida en el contenido largo. Fuente local, sin peticiones a Google Fonts.
- Formulario con timeout, prevención de duplicados, honeypot, feedback accesible y tratamiento de errores HTTP, del proveedor y de red.

## Verificaciones

| Área | Evidencia |
| --- | --- |
| Tipos y compilación | `pnpm build`: 11 páginas; sin errores. Persisten hints de componentes anteriores no importados. |
| Entrega del formulario | `pnpm test`: 12 pruebas correctas (8 de contacto y 4 de dirección/estabilidad del avatar); respuestas simuladas, sin envío de email. |
| Output estático | `pnpm check:output`: 11 páginas, un h1 y destino main por página; recursos locales, alt y dimensiones de imágenes válidos. |
| Dependencias | Instalación con lockfile congelado correcta; auditoría final con cero vulnerabilidades reportadas. |
| Desktop y móvil | Capturas de inicio a 1440, 390 y 707 px; contenido completo e imágenes cargadas. Contacto, sobre mí y caso técnico examinados a 390 px sin overflow horizontal. |
| Interacciones | Cambio de tema, cambio de expresión, filtros y restauración al volver del caso; menú móvil abre, Escape lo cierra y devuelve foco. |
| Detector visual | Una ejecución sobre las nuevas páginas, componentes, layout y estilos devolvió `[]`. No se suprimieron reglas. |
| Revisión independiente | La revisión pidió unificar la flecha de regreso y actualizar PRODUCT.md. Ambos cambios se aplicaron; el veredicto posterior fue `ship` para esos dos ajustes. |

Límites: las capturas no miden fluidez en todos los dispositivos ni Core Web Vitals de usuarios reales. Las alternativas de movimiento reducido y sin JS se implementaron por código; no se ejecutó una emulación completa de esos entornos en esta sesión. No se probó entrega real a Web3Forms ni se ejecutó GitHub Actions. La revisión visual se basó en el contrato de implementación; no había un mockup raster aprobado contra el cual medir fidelidad.

## Medios y datos pendientes

La nueva sonrisa es una variante generada del retrato ilustrado existente, optimizada a WebP (aproximadamente 43 KB). Las fotografías con expresiones no se han suministrado. No se inventaron nuevos clientes, testimonios o cifras de impacto. Las cifras anteriores presentes dentro de los casos necesitan fecha y respaldo antes de reutilizarse como afirmaciones de portada.

El antiguo workflow de publicación esperaba un servidor que Astro no generaba y dependía de Deno Deploy Classic. Se reemplazó por CI de validación. La aplicación del hosting actual y la publicación siguen pendientes: ver `hosting.md`.

## Ajuste del hero — 3 de noviembre

Presentación directa con nombre, profesión, ubicación y especialidades, inspirada en la claridad de porfolio.dev. Enlaces visibles de contacto, LinkedIn y GitHub. El CV usa un control secundario con icono de documento y descarga real con nombre de archivo. Se generaron cinco variantes WebP (aproximadamente 248 KB en total): mirada izquierda, derecha, arriba, abajo y saludo final sostenido. La sonrisa anterior permanece como estado inicial y fallback si falla una variante.

Verificación del ajuste: las cuatro direcciones se comprobaron con el puntero; el hover mostró saludo con aria-pressed=false; foco y Espacio activaron el saludo con teclado. Las seis imágenes cargaron. El seguimiento volvió a funcionar tras navegar a Sobre mí y regresar. La descarga guardó Jose-de-los-Santos-CV.pdf. Se revisaron 390, 707 y 1440 px y ambos temas, sin errores de consola ni desbordamiento horizontal en esos tamaños. El movimiento reducido sigue verificado por código, sin emulación del sistema. El control CvDownload.astro se reutiliza en inicio y Sobre mí.
