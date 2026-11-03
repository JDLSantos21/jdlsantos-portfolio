# Sistema de diseño — propuesta para JDLSantos

Estado: especificación de reconstrucción, pendiente de materialización visual. No se ha sustituido la interfaz actual ni se ha creado un `DESIGN.md` que finja describir un rediseño terminado. Producto confirmado en `PRODUCT.md`; auditoría en `portfolio-analysis.md`.

## Tesis

Un estudio personal de productos reales: tu cara recibe al visitante, tu trabajo ocupa la mayor superficie y tus decisiones conectan las pantallas con la ingeniería. Personalidad tranquila y detalle expresivo, sin convertir cada sección en un espectáculo.

## Direcciones exploradas

Se consideraron siete sistemas con aplicación a inicio y casos: dossier editorial de producto, cuaderno de investigación, galería de exposición, revista de tecnología, álbum fotográfico de autor, programa de muestra de proyectos y estudio de retrato. Sus familias son documental, expositiva y fotográfica. La exploración de Impeccable señaló el estudio de retrato como candidato para desarrollar; referencia reproducible `seed:4e79a2ee24bc336c`.

**Estudio de retrato:** fondo neutro claro, retrato recortado de gran escala, tipografía editorial precisa y galerías de proyectos que funcionan como sesiones de trabajo. Primer viewport con nombre y especialidad junto al retrato; al desplazarse aparece una portada de proyecto amplia. La continuidad se apoya en imagen y composición. Riesgo: el retrato puede eclipsar la obra si consume toda la primera pantalla; debe verse el comienzo del trabajo a una altura de portátil habitual.

**Dossier editorial**, alternativa recomendada para comparar: trabajo protagonista desde arriba, retrato más compacto integrado en la presentación, casos de lectura excelente. Menos dependencia de nuevos retratos; riesgo de parecer familiar si los medios y el copy son genéricos.

Se contrastaron las propuestas externas de Impeccable: composición colectiva de símbolos (declinada: ofrece personalidad pero debilita la identificación contigo; aporta disciplina de vocabulario consistente), collage rojo de menú rebelde (declinado: comunica energía pero compite con la lectura y la sobriedad del movimiento; aporta jerarquía contundente). No se toman sus adornos. Ninguna opción se considera elegida por el propietario todavía.

## Arquitectura del sistema

| Capa | Responsabilidad | Regla |
| --- | --- | --- |
| Referencia | Paleta y escalas primitivas | Solo aquí aparecen valores de color sin nombre semántico |
| Semántica | Canvas, surface, ink, muted, action, focus, success, danger | La misma intención conserva nombre entre temas |
| Componentes | Button, TextLink, ProjectPreview, ProjectMeta, CaseMedia, Portrait, Field, StatusMessage | Variantes limitadas y estados documentados |
| Patrones | Presentación, galería seleccionada, capítulo de caso, contacto | Composiciones distintas hechas con las mismas reglas |

La implementación futura puede vivir en `src/components/system`, `src/styles/tokens.css` y `src/styles/base.css`; una ruta de desarrollo `/design-system` mostrará estados y medios de ejemplo. No conviene añadir Storybook antes de necesitar aislamiento adicional: una página Astro cubre este tamaño de sistema con menos infraestructura.

## Fundaciones propuestas

Dos temas con igual estructura. Un solo acento de acción; los colores de los proyectos viven dentro de sus medios. Fondo claro gris verdoso muy leve, tinta profunda y azul nítido; para oscuro, fondo carbón y acento azul aclarado. Es una hipótesis para probar con retratos reales, no una elección automática por ser desarrollador.

Una familia sans variable con identidad, candidata Archivo, para títulos y texto. Segunda familia solo si la comparación visual demuestra una necesidad. Cuerpo 16–20 px, interlínea 1.5–1.65, ancho 60–70 caracteres. Títulos fluidos 40–88 px en escritorio y 36–48 px en móvil. El nombre y la propuesta no deben quebrarse en una columna estrecha de palabras. Código conserva una fuente monoespaciada.

Espaciado base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 144 px. Contenedor de 1280 px como punto de partida, márgenes 20 px móvil y 40 px escritorio. Doce columnas en escritorio, cuatro en móvil; el orden del DOM coincide con el orden de lectura. Casos con cuerpo estrecho y medios que pueden ocupar todo el contenedor. Redondeado consistente: controles 8 px, medios 16 px. Evitar sombras acumuladas y contenedores dentro de contenedores.

## Contratos de componentes

| Componente | Datos y variantes | Estados y comportamiento |
| --- | --- | --- |
| Button / TextLink | Acción primaria, secundaria o enlace; tamaño normal | Default, hover, focus-visible, active, disabled y loading; anchor para navegar, button para actuar |
| ProjectPreview | ID, título, problema breve, rol, portada, href | Imagen grande con proporción reservada; texto permanente; foco equivalente a hover; nombre de transición único |
| ProjectMeta | Rol, periodo, plataforma y enlaces reales | Omitir información no disponible; no rellenar con etiquetas vacías |
| CaseMedia | Imagen/video, dimensiones, alt, caption, crédito | Loading, error y reproducción opcional; póster visible; sin autoplay con movimiento reducido |
| Portrait | Conjunto de expresiones y etiquetas | Neutral, atención, sonrisa, saludo; prioridades y fallback definidos en el análisis |
| Field | Label, name, type, descripción y error | Autocomplete, foco, válido/inválido, disabled; error asociado con aria-describedby |
| StatusMessage | Estado y mensaje | Anuncio accesible; mensaje persistente hasta resolver o cambiar el estado |
| Section / Container | Ancho editorial o completo | Espaciado compartido; no confundir variación de composición con nuevos valores arbitrarios |

No arrastrar todos los componentes Radix al nuevo sistema: conservar solo los necesarios. Astro para estructura, contenido y medios; React para interacciones que lo justifiquen. GSAP para una coreografía compartida; CSS para feedback local. Motion queda durante la migración del About existente y se evalúa retirar cuando no tenga consumidores.

## Gramática de movimiento

| Intención | Tiempo inicial | Regla |
| --- | --- | --- |
| Feedback de control | 120–180 ms | Respuesta inmediata; sin rebotes en lectura |
| Expresión del retrato | 160–240 ms | Cambio sin desplazar contenido; mismo encuadre |
| Entrada localizada | 320–480 ms | Recorrido corto; visible por defecto y una sola vez |
| Portada a detalle | 380–520 ms | Origen y destino identificables, solo una imagen protagonista |

Ease de salida consistente, candidato `cubic-bezier(.22, 1, .36, 1)`. Como máximo uno o dos focos en movimiento por viewport. No animar layout en cada frame. Desactivar seguimiento y desplazamientos con movimiento reducido; conservar feedback y lectura. Sin scroll secuestrado, contadores inventados ni loader que bloquee la entrada.

## Gestión y verificación

Cada componente nuevo incluye sus estados en la página de sistema. Ningún color de interfaz se declara directamente en una página. Las excepciones de medio pertenecen al proyecto, no contaminan tokens globales. Antes de migrar el resto del sitio se verifican una portada, un formulario, un caso largo y sus equivalentes móviles. La elección final de familia, paleta y retratos se documentará a partir del resultado construido y revisado.
