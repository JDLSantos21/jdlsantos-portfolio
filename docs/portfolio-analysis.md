# Análisis y plan de reconstrucción

Fecha: 2 de noviembre de 2026, America/Santo_Domingo.

Estado: investigación, actualización técnica y propuesta de experiencia. El rediseño completo y el retrato interactivo todavía no están implementados. Este documento reemplaza los criterios estéticos anteriores como propuesta de trabajo; no presenta decisiones visuales pendientes como aprobadas.

## Objetivo confirmado

Mostrar trabajo y personalidad, para oportunidades laborales y clientes. El propietario prefiere un retrato suyo con distintas expresiones. La visita debe responder: quién eres, qué puedes construir, cómo piensas y cómo contactarte. La animación debe apoyar estas respuestas.

## Método y límites

Se revisaron las tres referencias en navegador, sus árboles de accesibilidad y capturas; se abrieron los casos Billdr AI de Poulo y Executive Parking Service de Jerry. Se observó la navegación por anclas de Eve y su galería. El proyecto se exploró con Codebase Memory, actualizado antes de continuar por encontrar información obsoleta. Se inspeccionaron contenido, estilos, rutas y lógica de interacción.

Se instalaron y leyeron [Web Design Reviewer de GitHub](https://skills.sh/github/awesome-copilot/web-design-reviewer) y [Web Design Guidelines de Vercel](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines). La primera aporta inspección visual y responsive; la segunda, revisión de implementación. Ambas se aplicaron junto con Impeccable y UI UX Pro Max. También se evaluó la skill local Design Taste Frontend como apoyo de criterio editorial; sus reglas no sustituyen el brief.

UI UX Pro Max devolvió una recomendación de brutalismo con cambios instantáneos: se descartó ese tratamiento porque contradice la fluidez solicitada. Sí se adoptan su narrativa por capítulos, alternativas a hover, límites al movimiento y lectura completa con movimiento reducido. Sus resultados son recomendaciones que hay que contrastar, no una identidad lista para copiar.

La revisión visual local se realizó en escritorio, con ancho de ventana de 1280 px. No se atribuyen pruebas móviles a esta sesión: el control del viewport produjo un error del navegador durante el intento. No se midieron Lighthouse, Core Web Vitals reales ni fotogramas por segundo. El contenido accesible de Poulo describe un retrato que mira al cursor; no se verificó mediante movimiento controlado del puntero. Las propuestas de expresiones siguientes son nuestras, no una afirmación sobre su implementación interna. Algunos vídeos de Poulo no pudieron reproducirse en el navegador de análisis.

## Qué aprender de las referencias

| Referencia | Evidencia observada | Aplicación al portfolio |
| --- | --- | --- |
| [Poulo](https://www.poulo.site/) | Presencia personal, trabajo segmentado y casos con problema, investigación, diseño y aprendizajes. El retrato está descrito como reactivo al cursor. | Relacionar personalidad con recorrido; demostrar decisiones en cada caso y mantener un camino directo a los proyectos. |
| [Graphical Jerry](https://www.graphicaljerry.design/) | Titular dominante, fotografía personal, proyectos conectados con páginas de proceso y contacto al cierre. | Claridad inicial y presentación visual grande. Incorporar una navegación interna breve en los casos largos. |
| [Eve Kayser](https://www.evekayser.com.br/) | Retrato de gran escala, composición oscura con acento turquesa, navegación por capítulos y galería con créditos. | Presencia humana fuerte, ritmo entre secciones y autoría explícita. Evitar trasladar una galería de decenas de trabajos a un inventario de cinco. |

La combinación útil es la cercanía de Poulo, claridad de Jerry y presencia escénica de Eve. Copiar sus colores, fotografías, emblemas, métricas o composición literal borraría tu identidad. Tampoco conviene heredar precargas bloqueantes, menús exclusivamente icónicos o movimiento constante porque aparezcan en una referencia.

## Diagnóstico del portfolio

### Mensaje y arquitectura de información

El titular actual saluda, pero no explica tu especialidad. La descripción enumera tecnologías y los proyectos aparecen después de un bento extenso. El stack se repite en el bento y en otra sección. El visitante tiene que interpretar mucha decoración antes de ver trabajo real.

Recomendación: identidad y propuesta claras en el primer viewport; tres proyectos elegidos inmediatamente después. Una presentación breve de tu forma de trabajar y un cierre personal. Las capacidades se demuestran dentro de los proyectos y se resumen una sola vez.

La colección contiene cinco proyectos, mientras otra superficie dice «15+». Esto no prueba que el dato sea falso, pero sí que requiere respaldo. Campus menciona más de 500 usuarios y otra sección más de 100: revisar definición y fecha antes de convertirlos en titulares. La disponibilidad y los años de experiencia también necesitan confirmación editorial.

### Hallazgos técnicos priorizados

| Prioridad | Fuente | Problema | Tratamiento |
| --- | --- | --- | --- |
| P1 | `src/components/Welcome.astro:15` y siguientes | Contenido principal con `opacity-0` hasta ejecutar GSAP. La primera captura lo muestra incompleto durante la entrada. | En la reconstrucción, HTML visible por defecto; el movimiento mejora una experiencia que ya se puede leer. |
| P1 | `src/pages/projects/[project].astro:88` | Clases interpoladas como `bg-${color}-50` no son detectables de forma fiable por Tailwind. | Mapa de clases completas o tokens semánticos; comprobar cada estado generado. |
| P1 | `src/utils/header.ts:90` | Limpieza incompleta: el cierre no se elimina y se intenta quitar una función distinta a la función anónima registrada en los enlaces. | Referencias estables o AbortController; limpieza antes de sustituir el DOM. |
| P1 | `src/utils/animations/projectCardsAnimation.ts` y `bentoAnimations.ts` | Inicialización por navegación sin un contrato único de desmontaje; el navegador reportó objetivos GSAP nulos. | Contexto por superficie, selectores acotados, revert y comprobaciones de existencia. |
| P1 | `.github/workflows/deploy.yml` | El build es estático pero el despliegue espera `dist/server/entry.mjs`. | Verificar el destino de hosting y adaptar el despliegue. En esta fase se corrigió la instalación reproducible; no se ejecutó un despliegue. |
| P2 | `src/components/cards/ProjectCard.astro:35` | Hover desplaza título y oculta descripción y stack; el cambio resta información durante la exploración. | Mantener los textos; animar imagen y señal de navegación de manera leve. Equivalente con foco. |
| P2 | `src/components/cards/ProjectCard.astro:61` | Todas las portadas cargan eager y sin dimensiones declaradas. | Tamaños y proporción reservados; primera imagen prioritaria y resto lazy. |
| P2 | `styles/global.css:4`, `src/layouts/Layout.astro:123` | Numerosas familias tipográficas, con peticiones duplicadas. | Una familia principal y, solo si lo justifica la identidad, una segunda. WOFF2 local con pesos limitados. |
| P2 | `src/utils/theme.ts`, `src/lib/utils.ts`, `src/hooks/useTheme.ts`, Layout | La preferencia de tema tiene varias implementaciones. | Una fuente de verdad y sincronización antes del intercambio de página. |
| P2 | `src/pages/index.astro`, `src/pages/projects.astro:11` | Orden por ID, aunque el esquema ya tiene prioridad y destacado; no hay política común de borradores. | Selector compartido: excluir draft, ordenar por prioridad y fecha; misma política en rutas estáticas. |
| P2 | `src/pages/projects/[project].astro` | Reconstruye la ruta de imagen desde el ID; no consume la misma fuente de portada de la tarjeta. | Resolver imagen una sola vez para lista, detalle y Open Graph. |
| P2 | Layout y páginas | Falta un salto al contenido y la jerarquía necesita revisión. | Semántica, foco visible, orden de lectura y navegación por teclado desde las primitivas. |
| P2 | `src/components/ui/carousel.tsx:69` | Se modifica el array de plugins durante render. | Si se conserva el carrusel, crear configuración estable sin mutar props. No usarlo como acceso único a proyectos. |
| P3 | Componentes Welcome duplicados, mocks y FeaturedProjects | Hay implementaciones paralelas y datos de demostración separados del contenido real. | Eliminar después de sustituir usos; una colección como fuente de verdad. |

El fallo de respuesta negativa del formulario ya se corrigió: HTTP fallido o `success:false` conduce a un mensaje de error. Se añadieron autocomplete y anuncio accesible. No se enviaron mensajes reales para probarlo.

## Experiencia propuesta

### Inicio

1. **Presentación:** nombre legible, «Desarrollo productos web y móviles» como propuesta inicial de copy, una frase personal, retrato expresivo y acción principal «Explorar proyectos». Contacto como enlace secundario; el CV permanece accesible sin competir como tercera acción dominante.
2. **Trabajo seleccionado:** Campus UNAPEC, Agua Lily y ERP API, sujetos a confirmar orden. Un proyecto amplio seguido de una composición de dos trabajos complementarios. Portada real, necesidad que resuelve, contribución personal y enlace al caso. Sin exigir hover para leer.
3. **Cómo construyo:** conectar producto, interfaz y arquitectura con decisiones reales. No otra pared de logotipos.
4. **Sobre mí:** trayectoria breve y un detalle personal verificable, con enlace a la página ampliada.
5. **Contacto:** invitación concreta para empleo o proyecto, correo visible, LinkedIn y CV.

### Índice de proyectos

Con cinco trabajos basta una lista visual de dos columnas en escritorio y una en móvil. Filtros solo si añaden valor: Todos, Web, Móvil y Backend; no generar categorías sin resultados. Registrar filtros en la URL para conservarlos al volver. La familia Agua Lily puede tener una entrada de ecosistema que conecte web, escritorio y móvil, conservando las URLs anteriores o redirigiéndolas si cambia la estructura.

### Detalle de proyecto

Comenzar por el resultado visual y un resumen que se pueda leer en 30 segundos. Después: contexto, problema, rol y límites, decisiones, solución mostrada en pantallas, resultado verificable, aprendizajes y siguiente proyecto. Índice de anclas discreto en escritorio; en móvil, un control simple que no tape el contenido.

Para Campus: organizar la historia por experiencia académica y acceso a información; verificar la cifra de usuarios. Para Agua Lily: narrar el flujo operativo entre canales en vez de tres descripciones desconectadas. Para ERP: diagramas propios de arquitectura, una solicitud de ejemplo y decisiones sobre límites, consistencia y autorización; no presentar una API como una web con mockups decorativos. No inventar cifras para completar una plantilla.

Ampliación futura del esquema: `role`, `context`, `problem`, `decisions`, `outcomes` con fuente y fecha, `gallery` con alt y caption, y enlaces con etiqueta. Mantener los campos actuales hasta migrar los cinco documentos. El Markdown debe describir contenido; los estilos de presentación pasan a componentes compartidos.

## Retrato y movimiento

Usar retratos con mismo encuadre, luz, tamaño y recorte para evitar saltos: neutral, sonrisa, concentración y saludo; opcionalmente miradas izquierda/derecha. El perfil actual y las cinco imágenes de `public/assets/avatar` son material ilustrado existente; no se han aprobado como los nuevos retratos fotográficos.

| Situación | Respuesta propuesta | Alternativa |
| --- | --- | --- |
| Reposo | Retrato neutral, inmóvil | Siempre visible sin JS |
| Puntero cerca | Mirada o inclinación pequeña, dentro del área del retrato | Desactivada con puntero grueso o movimiento reducido |
| Foco/hover de contacto | Sonrisa durante la interacción | Mismo estado con teclado |
| Foco/hover de proyecto | Expresión de atención | Mantener portada y textos legibles |
| Toque en retrato | Saludo breve mediante botón etiquetado | Sin necesidad de descubrir hover |
| Fuera de pantalla/pestaña oculta | Pausar y liberar seguimiento | Imagen estática |

Una máquina de estados debe decidir prioridades: reducción de movimiento y visibilidad primero; después foco/interacción; al final seguimiento de puntero. Usar requestAnimationFrame o GSAP quickTo, sin actualizar estado React por cada movimiento. Precargar neutral y sonrisa; cargar expresiones secundarias después del contenido esencial. Nada de cámara, seguimiento biométrico ni necesidad de 3D.

La transición firma será portada de proyecto → portada del caso, con nombre único compartido. Navegación normal conserva continuidad discreta; los enlaces externos no se transforman en escenas. Al volver se recuperan posición y filtro. Evitar persistir contenido completo de casos distintos. Inicialización en `astro:page-load`; desmontaje de listeners, observadores y GSAP antes de `astro:before-swap`. La [documentación de transiciones de Astro](https://docs.astro.build/en/guides/view-transitions/) fundamenta este ciclo.

## Secuencia de reconstrucción

1. Base técnica actualizada y verificable: completada en esta fase.
2. Cerrar dirección visual con composiciones del inicio, ficha y móvil; revisar retratos y contenido.
3. Construir tokens, primitivas y una página interna de sistema. Contrastar una composición antes de extenderla al resto.
4. Migrar inicio, índice y plantilla de caso; adaptar cada proyecto a su contenido.
5. Unificar navegación, tema, contacto, 404 y SEO; retirar implementaciones sustituidas.
6. Añadir el retrato y transiciones sobre páginas estáticas que ya funcionan.
7. Validar 375, 768, 1280 y 1920 px; teclado, movimiento reducido, vuelta atrás, carga directa, envío fallido y sin JS. Medir rendimiento antes de publicar.

Objetivos de aceptación propuestos: LCP ≤2.5 s, CLS ≤0.1 e INP ≤200 ms en condiciones documentadas; no se presentan como resultados medidos. Contraste AA, controles táctiles de al menos 44 px, ninguna información solo en hover y ninguna animación obligatoria para navegar o leer.
