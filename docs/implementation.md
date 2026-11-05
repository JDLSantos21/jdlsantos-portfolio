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

## Avatar 3D y revisión posterior

El cambio de fotografías por dirección se sustituyó por Three.js y una malla volumétrica reconstruida localmente con TripoSR. El modelo publicado tiene rig de cuello y suavizado por cuaterniones. Después de la revisión del usuario se retiró completamente el brazo, el control de saludo y la petición de su GLB. La textura de detalle queda restringida al centro de la cara; orejas, laterales y mandíbula usan el color inferido sobre su propia geometría, evitando el doble contorno de la proyección frontal.

El avatar pesa 1 090 436 bytes, con 49 280 triángulos y una llamada de dibujo. Hay 18 pruebas correctas, incluidas decodificación, volumen, pesos y separación de torso/cabeza. El build conserva los hints heredados y el aviso del chunk Three.js cargado de forma diferida. El detector sobre los scripts del retrato y el componente devuelve []. Los avisos tipográficos/radios del CSS global quedan como observaciones previas fuera de este cambio; no se añadieron supresiones.

Desarrollo y preview usan server.host=0.0.0.0 y puerto 4321. Se verificó escucha 0.0.0.0:4321 y respuesta HTTP 200 en la IP Wi-Fi 10.0.0.12. No se ha verificado desde un teléfono físico; sí se revisó la composición a 390 px. Más detalles y reproducción local en avatar-3d.md.

## Parecido desde fotografía — después del checkpoint 2b61b5b

Se generó portrait-jose.webp desde la fotografía que proporcionó Jose y se reconstruyó de nuevo la malla localmente. El resultado sustituye el pelo liso de lado y la perilla del avatar anterior por rizos cortos, barba completa y proporciones de rostro adultas basadas en esa referencia. Se centró la proyección de detalle facial y se equilibró suavemente la geometría superior de la cara; la iluminación es bilateral para que ambos ojos reciban el mismo tratamiento.

El perfil avatar-rig.json ajusta cuello y hombros a la nueva proporción del busto. GLB final: 51 916 triángulos, 1 174 504 bytes; referencia WebP: 93 222 bytes. La imagen original no se incorporó a public. El commit 2b61b5b se creó antes de aplicar la fotografía; estos cambios posteriores quedan disponibles para revisión.

Validación: 18 pruebas correctas, build de 11 páginas y check:output correctos. Se revisó la cara frontal y girada a ambos lados; vista de 390 px sin overflow horizontal y consola sin errores. El validador glTF reportó cero errores y cero warnings (con aviso informativo sobre el códec Meshopt). Servidor activo en 0.0.0.0:4321 para prueba desde el móvil.

## Seguimiento táctil por scroll

Se añadió un objetivo de rotación calculado a partir de la posición vertical del retrato en la pantalla, con giro lateral de hasta 8° e inclinación de hasta 14°. Usa el mismo suavizado por cuaterniones y render bajo demanda del cursor; no añade un bucle permanente ni bloquea gestos nativos. La detección de entrada usa capacidades de hover/puntero y el tipo de evento, permitiendo cambiar entre táctil y ratón en equipos híbridos. Movimiento reducido mantiene la pose frontal. Los cambios de orientación y tamaño recalculan el objetivo.

Validación automatizada: 25 pruebas correctas, incluido móvil sin ratón, cambio táctil/ratón, overscroll, continuidad y limpieza de listeners/carga diferida al navegar. Build de 11 páginas y check:output correctos. Se conservan los 11 hints heredados y el aviso de tamaño del chunk Three.js. La comprobación visual a 390 px no sustituye la prueba en un teléfono físico; el servidor sigue disponible en la red local.

## Parecido con vistas complementarias y cuello articulado

Tras recibir las nuevas fotografías se generó una referencia frontal a partir de cinco vistas de la cara, conservando una complexión media robusta con mejillas moderadas, mentón y mandíbula más definidos y barba corta. Las fotos se usaron como referencias visuales de identidad; no se publicaron en el proyecto. TripoSR sigue reconstruyendo desde una sola referencia derivada. Se corrigieron las superficies externas de las orejas directamente en la geometría antes de generar UVs; no se estrechó globalmente la cabeza.

Se sustituyó el pivote bajo único por una cadena Body → Neck → Head con dos pivotes cervicales y reparto 35%/65% del giro. Se ampliaron las transiciones de pesos para reducir compresión posterior y se moderaron los límites a 26° de yaw y 14° de pitch. La parte superior del cuello de la camisa acompaña suavemente la rotación; torso inferior y hombros exteriores permanecen anclados. Cursor de escritorio, scroll táctil, movimiento reducido y render bajo demanda se conservan.

GLB: 49 500 triángulos, 1 161 424 bytes y una llamada de dibujo; referencia WebP: 102 892 bytes. Validador glTF: cero errores y cero warnings, con el aviso informativo habitual del códec Meshopt. Las 26 pruebas pasan; la nueva prueba aplica las cuatro diagonales extremas sobre la geometría comprimida y verifica anclajes, cara rígida y distorsión acotada de la superficie cervical central. Build y check:output correctos; se conservan los hints y el aviso de tamaño del chunk anteriores.

Revisión visual: frente y ambos giros laterales en escritorio, vista de 390 × 844 sin desbordamiento horizontal, WebGL activo y consola sin errores. No se ha probado en un teléfono físico. El detector del runtime devuelve []; no se añadieron supresiones. Respuesta HTTP 200 en http://10.0.0.12:4321/ para prueba desde la misma Wi-Fi.

## Recuperación del estilo de avatar ilustrado

Jose rechazó la apariencia fotográfica y pidió recuperar el carácter del avatar original manteniendo el parecido. Se generó una nueva ilustración con profile.webp como referente de estilo y tres fotos ya suministradas como referentes de identidad. La referencia presenta ojos expresivos, piel suave, sonrisa cerrada, rizos negros y barba corta. Esta preferencia queda registrada en PRODUCT.md y DESIGN.md.

Se reconstruyó la malla desde esa ilustración. El detalle facial también procede de la ilustración y se registra con las cuencas y cejas mediante upperFaceProjection en el perfil; el fundido superior evita proyectar pelo sobre la frente. Se conserva la cadena cervical, el seguimiento del cursor, el scroll táctil y movimiento reducido. La transición inferior del cuello se amplió a [0,08, 0,32] para las proporciones nuevas. GLB final: 48 330 triángulos, 1 161 368 bytes; referencia WebP: 73 060 bytes. Validador glTF sin errores ni warnings. Las pruebas de malla conservan los límites de distorsión existentes, sin relajar sus umbrales.

Validación final: 26 pruebas correctas, build de 11 páginas y check:output correctos. Se revisó el avatar frontal y durante el giro en el hero; consola sin errores. Servidor de desarrollo disponible en la red local, con HTTP 200 en http://10.0.0.12:4321/. Capturas reales: .impeccable/review/hero-avatar-ilustrado.jpg y avatar-ilustrado-detalle.jpg.

## Registro fiel a la ilustración suministrada

Jose volvió a adjuntar la ilustración como referencia visual. Se conservó esa referencia y se corrigió su conversión, sin generar otro personaje. register-avatar.py ajusta la silueta y 135 puntos faciales de la malla con MediaPipe local y una deformación suave, conservando la profundidad original. En la comparación local de 1024 px, el error medio de registro bajó de 14,36 a 3,59 px; no es una puntuación de parecido. Métricas y hash de referencia en docs/assets/avatar-registration.json.

El atlas conserva ahora todo el frente de la ilustración sobre geometría registrada. Un pase de profundidad evita proyectar el rostro sobre superficies ocultas. KHR_materials_unlit y la preservación de MeshBasicMaterial sin tone mapping conservan la iluminación ilustrada original. Se recalibraron los pivotes a 0,16 y 0,31 y se extendió la mezcla por debajo de la mandíbula; las pruebas comprueban ahora la rigidez de toda la cara y no solo de su parte superior. No se relajaron los límites de distorsión del cuello. El seguimiento por cursor y scroll y el movimiento reducido se conservan.

GLB final: 48 236 triángulos, 1 133 280 bytes, una llamada de dibujo; validador sin errores ni warnings. Las 26 pruebas, build de 11 páginas y check:output pasan. Revisión frontal, giros hacia ambos lados y vista de 390 × 844 sin desbordamiento horizontal ni errores de consola. No se ha verificado en teléfono físico. Detector del runtime sin hallazgos y sin nuevas supresiones. El servidor sigue expuesto en la red local con HTTP 200 en http://10.0.0.12:4321/. Captura real: .impeccable/review/avatar-referencia-detalle.jpg.

## Checkpoint aprobado y reparación de superficies laterales

Se creó el commit 297b320, feat: preserve illustrated avatar likeness and mobile tracking, antes de modificar el aspecto que Jose aprobó. Después se localizaron las franjas de las patillas, el contorno duplicado bajo la mandíbula y el parche blanco de la nuca mediante renders de pose con posiciones de reposo por píxel.

Se generó una referencia lateral editando un render del mismo avatar, con su encuadre y giro registrados. Se guarda en docs/assets/avatar-side-reference.webp con el prompt exacto en su sidecar. El horneado la usa solo sobre máscaras locales de sienes, mandíbula y nuca, adaptadas simétricamente y comprobadas contra una segunda profundidad. La calibración de color conserva el tono del referente frontal. La región de las cejas queda protegida. No se cambió el referente frontal, el rig ni el seguimiento del cursor/scroll.

Se suavizaron pequeños salientes posteriores y la profundidad de las sienes; desplazamiento máximo 0,00689 en coordenadas de altura normalizada. Una comparación offline de la región central de la cara a 900 px da un cambio medio de 0,925 por canal RGB en escala 0–255 y percentil 95 de 3; es una medida local y no una comparación de toda la imagen. Datos en docs/assets/avatar-surface-repair.json. La reparación queda incorporada al atlas, sin nuevos pases ni peticiones en la web.

GLB final: 48 040 triángulos, 1 130 924 bytes, una llamada de dibujo. Las 26 pruebas pasan, build de 11 páginas y check:output correctos; validador glTF sin errores ni warnings. Verificados ambos giros en el navegador y consola sin errores. Las capturas reales están en .impeccable/review/avatar-laterales-left.jpg y avatar-laterales-right.jpg. Servidor disponible en 0.0.0.0:4321; HTTP 200 en http://10.0.0.12:4321/. Los hints y el aviso de tamaño del chunk anteriores se conservan.


### Mandíbula y nuca: corrección geométrica

- Checkpoint previo solicitado por el propietario: `4530f42`.
- Suavizado continuo de la cara inferior de la mandíbula para eliminar su borde de aspecto cuadriculado; reducción del saliente posterior entre cuello y camisa, con transiciones suaves y conservación de la identidad frontal aprobada.
- Apariencia lateral vinculada a las coordenadas previas al ajuste para evitar deslizamiento del atlas. Sin dependencias, materiales ni pases nuevos en runtime.
- GLB final: 45 894 triángulos, 1 095 488 bytes. glTF Validator: 0 errores y 0 avisos (1 información por Meshopt).
- Validación: 26 pruebas correctas, build de 11 páginas y `check:output` correctos. Se conservan los 11 hints previos y el aviso del chunk diferido de Three.js.
- Capturas reales del navegador con giro a ambos lados y mirada elevada; inspección adicional del relieve sin textura. Vista por viewport móvil, sin ensayo en teléfono físico. Servidor en `0.0.0.0:4321`.


### Completar la barba bajo la mandíbula

- Checkpoint previo solicitado: `370ab2c`.
- Referencia elevada de ImageGen para cerrar los huecos de barba bajo el mentón y a ambos lados. Proyección localizada con visibilidad y transición suave, incorporada al atlas existente.
- Geometría de autoría comparada con la versión previa: distancia máxima 0,0. El rig, la identidad facial y la lógica de seguimiento se conservan.
- GLB final: 45 894 triángulos, 1 095 096 bytes; glTF Validator sin errores ni avisos (1 información por Meshopt).
- 26 pruebas, build de 11 páginas y `check:output` correctos. Permanecen los 11 hints previos y el aviso del chunk diferido de Three.js.
- Capturas reales del modelo interactivo desde ambos lados. Preview disponible en red local en `0.0.0.0:4321`.

### Hero y paleta: portfolio-atmosphere

- Rama `codex/portfolio-atmosphere`, desde `44c3799`. Paleta compartida: carbón azulado y menta en oscuro; minerales claros y verde profundo en claro. Tokens ambientales para los degradados laterales y el fondo del retrato.
- Hero con saludo, nombre en dos líneas, resumen profesional y una acción de contacto. Se retiran la nota adicional, la fila de proyectos/CV y las leyendas bajo el avatar. GitHub/LinkedIn pasan al header como enlaces SVG con nombre accesible, destino real y áreas de 44 px.
- El avatar aprobado se presenta libre sobre el fondo y con máscara alfa inferior; no se cambian modelos, texturas ni lógica de seguimiento. SHA-256 del GLB conservado: `87d3b4c2536d3a6a312c87fc645f77b1bfdff193357f0f9292e58ca80eeadad1`.
- DESIGN.md y su sidecar reflejan los colores, la tipografía del hero y la presentación actual. Sin nuevas dependencias ni imágenes generadas.
- Inspección en 1440, 768, 390 y 320 px: sin desbordamiento horizontal; menú móvil, temas y navegación /about → inicio operativos. Contraste de roles: texto secundario/canvas 5,84:1 en claro y 9,77:1 en oscuro; acción principal 6,56:1 y 9,81:1. Son medidas de los tokens, complementadas con inspección sobre el degradado.
- Pasan las 26 pruebas, build de 11 páginas y `check:output`. Persisten los 11 hints anteriores y el aviso del chunk diferido de Three.js. El detector deja 25 avisos orientativos de tamaños/radios en reglas existentes; no encuentra problemas no orientativos. No se añadieron supresiones.
- Capturas de escritorio y móvil en `.impeccable/review/portfolio-atmosphere-*`. La inspección con CDP de design-taste se sustituye por lectura DOM y capturas CUA según las reglas del entorno.
- Preview HTTP 200 en `http://10.0.0.12:4321/`, servido en `0.0.0.0`.

### Hero móvil y trayectoria profesional/académica

- Checkpoint solicitado: `fe26a87`, con el diseño atmosférico aprobado y los logos suministrados. Se continúa en `codex/portfolio-atmosphere`.
- Solo en el hero hasta 700 px: avatar primero, texto centrado y contacto compacto (154 × 44 px medidos a 320 px). Tablet mantiene botón de 58 px, título de 53,76 px a 768 px y avatar en su columna. Escritorio conserva la composición. Nombre visible y metadatos: Jose De Los Santos.
- `Journey.astro` muestra una lista cronológica tras el hero. Agua Lily (líder de tecnología, agosto 2019–abril 2026), culminación académica UNAPEC en diciembre de 2024 y Qik desde abril de 2026. La preferencia de un solo cargo en Agua Lily fue confirmada por el propietario. Fuentes y límites de acceso en `docs/journey-sources.md`.
- Datos centralizados en `src/data/journey.ts`. Logos originales intactos, espacio reservado y texto de organización adyacente. No se alteró el GLB ni su textura.
- Neón vertical con gradiente menta/azul y avance reversible ligado al scroll. GSAP ScrollTrigger ya estaba disponible en la dependencia instalada; no se añadieron dependencias al proyecto. El contenido permanece visible sin JavaScript; movimiento reducido muestra una línea estática completa. ResizeObserver y fonts.ready recalculan sus extremos; la navegación limpia observadores y animación.
- Se verificó progreso 0,347 → 0,935 al bajar y 0,664 al retroceder. Navegación inicio → sobre mí → inicio sin errores de consola y con reinicio correcto de la línea. Inspección visual en ambos temas; 320, 390, 768 y 1440 px sin desbordamiento horizontal.
- Las 26 pruebas existentes pasan; compilación y `check:output` de 11 páginas correctos. Verificación adicional del HTML final: los tres hitos presentes y sin el cargo QA, conforme a la elección del propietario. El detector no encontró incidencias en los archivos nuevos de la trayectoria. Sin supresiones; permanecen los hints anteriores y el aviso del chunk diferido de Three.js.
- Capturas: `.impeccable/review/journey-mobile-hero.jpg`, `journey-mobile-timeline.jpg` y `journey-desktop-timeline.jpg`. Servidor expuesto en `0.0.0.0:4321`, HTTP 200 por Wi-Fi.

### Espaciado, contacto y suavidad del recorrido

- Separación hero → trayectoria: 96 px en móvil y `clamp(7rem, 10vw, 10rem)` en pantallas mayores (144 px medidos a 1440 px). El avatar móvil deja 24 px antes del saludo. La composición de tablet y escritorio se conserva.
- Contáctame pasa a enlace de texto subrayado, sin relleno y con área mínima de 44 px. Hablemos pierde la flecha tanto en el header como en el menú móvil.
- Corrección del propietario: expansión vertical del halo, con ancho constante. El segmento crece de 48 a 192 px, se acorta al retroceder y acompaña el progreso con scrub de 0,45 s.
- Se añade Lenis 1.3.27, desde el registro npm, para suavizar la rueda y sincronizar ScrollTrigger. Touch conserva scroll nativo; movimiento reducido desactiva la inercia. El reloj RAF trabaja bajo demanda y excluye el tiempo inactivo u oculto; abort y navegación lo limpian. Diálogos, textarea y bloques de código conservan scroll nativo.
- 29 pruebas correctas, incluidas tres de movimiento, tiempo inactivo, visibilidad, preferencias y limpieza. Build de 11 páginas y check:output correctos; permanecen los 11 hints previos y el aviso de Three.js diferido. Sin supresiones nuevas.
- Inspección CUA a 390 × 844 y 1440 × 1000, sin desbordamiento. El contacto móvil mide 88,6 × 44 px. Progreso del halo 0,479 → 0,990 → 0,886: alturas 117 → 191 → 176 px, ancho constante de 4 px. Menú móvil y navegación inicio → sobre mí → inicio correctos, sin errores de consola.
- Capturas reales: `.impeccable/review/journey-spacing-mobile.jpg`, `journey-spacing-desktop.jpg`, `journey-glow-mid.jpg` y `journey-glow-expanded.jpg`. Preview HTTP 200 en Wi-Fi `http://10.0.0.12:4321/`, servidor en `0.0.0.0`.

### Entrada inicial coordinada con el avatar

- Rama `codex/portfolio-entry`. Pantalla inicial con monograma jds., paleta actual y apertura circular SVG sobre la página real. Sin nuevas dependencias ni cambios al GLB. GSAP coordina la apertura de 850 ms y la entrada escalonada de los elementos del hero.
- `setupEntry` observa el primer fotograma WebGL mediante `data-renderer` y espera las fuentes. Máximo de espera: 3200 ms; después muestra el fallback existente. La carga fallida notifica directamente a la entrada. Entrar ahora permite saltarla. Un escape inline independiente a los 6000 ms cubre fallos del bundle. Sin JavaScript, el contenido se muestra normalmente.
- Movimiento reducido omite la pantalla y la animación espacial. La secuencia completa ocurre solo al entrar al documento; volver al inicio mediante ClientRouter conserva las transiciones de navegación. Observer, temporizadores, tweens y atributos inert se limpian al salir. La rueda no activa Lenis durante la presentación.
- Compilación de 11 páginas y check:output correctos; 29 pruebas existentes correctas. Se conservan los 11 hints previos y el aviso del chunk diferido de Three.js. Inspección real CUA en 1440 × 1000 y 390 × 844: apertura, salida manual y navegación inicio → sobre mí → inicio sin errores de consola ni desbordamiento horizontal. Sin prueba en teléfono físico ni simulación de red lenta.
- Capturas secuenciales reales en `.impeccable/review/entry-frame-*.jpg`, vistas móviles `entry-mobile*.jpg` y GIF de revisión `portfolio-entry-preview.gif`. Preview compilado expuesto en `0.0.0.0:4321`, HTTP 200 por Wi-Fi.

### Carga visible y recorrido del monograma al header

- Push solicitado completado: `master` remoto actualizado de `fdd8448` a `e513609`. La variante posterior se desarrolla en `codex/entry-logo-handoff` para revisión.
- Línea indeterminada bajo el monograma y texto Preparando el retrato. El barrido CSS de 1250 ms solo existe durante la espera y se pausa al ocultar el documento; no simula un porcentaje de descarga.
- El monograma viaja durante 1050 ms hasta las coordenadas y dimensiones del lettering real del header. Tracking compartido -0,04em y peso 750; traslado y escala mediante transform. El lettering del header se revela al entregar la animación. Saltar, abortar o redimensionar durante el recorrido restablece la interfaz.
- Build y check:output correctos. Inspección CUA con capturas secuenciales reales: 1440 × 1000 y 390 × 844, sin errores de consola ni desbordamiento. Encaje final de escritorio en x=72,5/y=34, ancho=58,22 px; móvil x=20/y=24, ancho=51,77 px. Salida manual sin atributos inert pendientes y con logo visible. Permanecen los hints y el aviso de Three.js previos.
- Artefactos `.impeccable/review/handoff-*.jpg`, `handoff-mobile-*.jpg` y `logo-handoff-preview.gif`. La variante está disponible en el preview local, sin publicar todavía sus cambios de código.

### Espera integrada en la firma

- El propietario rechazó el barrido por parecerle corriente. Se elimina la barra y su etiqueta visible; la propia puntuación menta recorre j, d y s, que responden con pequeños desplazamientos. Ciclo de 2400 ms, solo durante la espera y pausado con documento oculto. El estado accesible se conserva.
- Al estar listo el avatar, se capturan las transformaciones CSS actuales de las letras y el punto. GSAP las lleva a reposo en 240 ms mientras empieza el recorrido al header, evitando un salto al interrumpir el ciclo. No se alarga la espera para completar una vuelta.
- Compilación correcta de 11 páginas. Inspección CUA en escritorio y móvil, sin errores de consola ni desbordamiento, con respuesta del GLB retrasada 2000 ms mediante un servidor local exclusivo de QA. La aplicación compilada y su límite de espera permanecen sin retardo artificial. Salida automática de escritorio y botón Entrar ahora verificados sin atributos inert pendientes.
- Secuencias reales `.impeccable/review/signature-*.jpg`, `signature-mobile-*.jpg` y `signature-loading-preview.gif`. Servidor de simulación temporal cerrado al finalizar; preview normal en `0.0.0.0:4321`.

### Halo continuo y fondo sutil

- Rama `codex/smooth-entry-aura`, desde `4a1e69f`. Por preferencia del propietario, se retiran las animaciones de letras y punto. La firma permanece quieta durante la espera y conserva su recorrido al header al finalizar.
- Halo vertical inspirado en el timeline, junto al monograma: escala Y 0,72–1,06 y opacidad 0,55–0,95, con 3,6 s por dirección y easing continuo. El contenedor se desvanece al abrir; el pulso no se reinicia en ese instante. El desenfoque es fijo y localizado.
- Gradientes laterales con los mismos colores y posiciones: leve escala de la capa y variación de opacidad en 16 s por dirección. El ambiente de entrada hace una variación mínima en 12 s. Se animan transform y opacity, sin recalcular los colores del gradiente. Pestaña oculta y scroll fuera del ambiente pausan el movimiento; movimiento reducido mantiene el fondo estático.
- Build y check:output correctos (11 páginas). CUA: escritorio oscuro y móvil claro, con carga del GLB retrasada 2000 ms solo en servidor de QA. Texto y punto sin transformaciones mientras esperan; halo con progreso continuo; salida automática sin inert pendiente. Sin desbordamiento ni errores de consola. A scrollY=1315 se verifica el fondo pausado. Permanecen los hints previos y el aviso del chunk diferido de Three.js; sin supresiones.
- Capturas reales `.impeccable/review/aura-*.jpg`, `aura-mobile-light-*.jpg` y `smooth-aura-preview.gif`. Sin retardo añadido a la aplicación normal; preview en `0.0.0.0:4321`. Simulación temporal cerrada al finalizar.

### Halo horizontal bajo la firma

- Rama `codex/horizontal-entry-halo`, desde `acd6af3`. Halo centrado 24 px debajo de jds., ancho de 144 px en escritorio y 96 px en móvil; línea estable de 2 px. El resplandor aumenta y disminuye de intensidad y expansión vertical, sin barrido ni variación del ancho.
- Pulso de 1,8 s por dirección (3,6 s por vuelta), con easing alterno suave. La luz difusa escala Y entre 0,65 y 1,4 y la opacidad entre 0,4 y 0,95. Pausa de pestaña oculta y movimiento reducido aplicadas también al pseudo-elemento luminoso.
- Compilación y check:output correctos. CUA en escritorio y 390 × 844: separación de 24 px y centro alineado; sin desbordamiento ni errores. Se observó subida de opacidad 0,411 → 0,948 y bajada a 0,925 antes de abrir. Salida automática y botón Entrar ahora sin inert pendiente. Simulación local de respuesta GLB +2000 ms para observar la espera, sin retardo en la aplicación normal.
- Capturas `.impeccable/review/horizontal-halo-*.jpg`, `horizontal-halo-mobile.jpg` y GIF `horizontal-halo-preview.gif`. Preview normal en `0.0.0.0:4321`.

### Mínimo breve y pintura de la esquina superior en móvil

- Mínimo de 600 ms medido desde el script inline que muestra la entrada. Se solapa con fuentes y primer render WebGL; no se suma a una carga que ya dure más. El timeout de 3200 ms, movimiento reducido y salida manual prevalecen. Helper `src/lib/entry.ts`; limpieza de ambos temporizadores al salir o interrumpir.
- La captura del propietario muestra una mancha clara en oscuro e inversa en claro, compatible con el fondo `--ink` del enlace Saltar al contenido. Ese control estaba fixed y desplazado fuera del viewport con translateY(-200%). Se sustituye por un enlace de 1 px recortado, opacidad 0 y fondo transparente, sin desplazamiento; recupera su panel visible únicamente al recibir foco.
- [Explicación de WebKit sobre extensión de color de elementos fijos hacia la barra de Safari](https://bugs.webkit.org/show_bug.cgi?id=301756#c2). Esta fuente respalda el mecanismo; atribuir la captura al skip link es una inferencia basada en su color, posición y código, pendiente de comprobación en Safari/iPhone físico. No se intenta resolverlo cambiando theme-color.
- 32 pruebas correctas (tres nuevas para el mínimo concurrente y entradas inválidas), build y check:output correctos. CUA: modelo WebGL listo mientras continúa pending y posterior apertura; salida manual en 498 ms desde la navegación, sin esperar al mínimo y sin inert pendiente. Enlace inactivo transparente, 1 × 1 px, sin transform; Tab lo revela y Enter enfoca main y lo oculta de nuevo. Vista móvil de 390 × 844 en ambos temas, sin errores de consola.
- Capturas `.impeccable/review/entry-corner-dark.jpg` y `entry-corner-light.jpg`. Preview en red local `0.0.0.0:4321`; inspección de viewport móvil en Chromium, sin emulación de la barra de Safari.

### Cobertura completa de la entrada en móvil

- La captura del propietario mostraba experiencia detrás del borde inferior de la entrada, junto a la barra de Safari. La capa fixed adopta alto dinámico 100dvh, con 100vh/100svh como respaldo; el SVG tiene dimensiones CSS explícitas de 100% y la capa lleva fondo canvas opaco durante pending.
- Header, main y footer permanecen visualmente ocultos solo durante pending. Se usa visibility, conservando dimensiones e intersecciones para cargar y renderizar el avatar. Al abrir la máscara, saltar, finalizar el escape o activar movimiento reducido, el contenido se muestra normalmente. Así no queda contenido inferior expuesto detrás de las áreas de navegador móvil.
- Build y check:output correctos (11 páginas). CUA: viewport móvil de 390 px con alturas 844 → 932 → 780 durante la espera; borde inferior de la capa y SVG coincide con el viewport, y main sigue hidden. Se confirma primer render WebGL, paso a opening con main visible, salida automática e inmediata sin inert pendiente y sin errores de consola. Sin validación física en Safari/iPhone.
- Captura real en `.impeccable/review/entry-fullscreen-mobile-light.jpg` a 390 × 844. Simulación GLB +2000 ms exclusiva de QA, detenida al terminar; preview normal disponible en `0.0.0.0:4321`.
