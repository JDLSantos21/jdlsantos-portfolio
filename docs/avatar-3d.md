# Avatar 3D

El retrato usa geometría volumétrica y un rig de cuello en Three.js. La cabeza sigue el cursor en escritorio y el scroll en pantallas táctiles; el torso inferior permanece anclado y el cuello superior de la camisa acompaña el gesto. El brazo fue retirado tras la revisión del usuario.

## Referencia y parecido

La versión vigente recupera el estilo de personaje 3D de public/assets/profile.webp, solicitado explícitamente por Jose tras rechazar la versión de apariencia fotográfica. ImageGen integrado combinó ese referente de estilo con tres de las fotografías de cara ya suministradas: rizos cortos con laterales degradados, cejas marcadas, ojos marrones expresivos, nariz redondeada, labios naturales y barba corta. La piel es suave e ilustrada y la expresión tiene una sonrisa cerrada. La complexión se mantiene media robusta, sin inflar mejillas ni cuello. Las fotos originales permanecen fuera de los archivos públicos. La referencia está en public/assets/portrait-jose.webp y el prompt exacto se conserva en su sidecar.

Las fotos complementarias guían el parecido de la referencia; TripoSR reconstruye desde esa única imagen frontal. No se trata de fotogrametría multivista ni de un escaneo de la persona. Las superficies no visibles se infieren. La apariencia y las proporciones se revisan en el navegador de frente y durante los giros.

Jose volvió a suministrar esa ilustración como la referencia visual que debe conservarse. La conversión actual no genera otra identidad: scripts/register-avatar.py ajusta primero la silueta y después 135 puntos faciales de la malla a la ilustración con una deformación local suave. MediaPipe se ejecuta solo en el entorno de autoría. La profundidad volumétrica original se conserva. El error medio de los puntos en una comparación de 1024 px pasó de 14,36 a 3,59 px; esto mide registro geométrico local, no parecido personal ni calidad global.

La apariencia frontal usa la ilustración completa registrada. Un pase de profundidad identifica las superficies visibles desde la cámara de referencia y evita volver a pintar la barba o la cara sobre superficies ocultas del cuello. Las zonas laterales y posteriores conservan su color inferido. Ya no se aplican la corrección gaussiana de los ojos ni el escalado manual de orejas después del registro. La iluminación suave de la ilustración se preserva con KHR_materials_unlit, sin una segunda iluminación ni tone mapping que oscurezca los rasgos.

## Investigación

- [SkinnedMesh](https://threejs.org/docs/pages/SkinnedMesh.html) y [Quaternion](https://threejs.org/docs/pages/Quaternion.html): articulación de la malla e interpolación continua.
- [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html): GLB con skinning, Meshopt y texturas WebP.
- [TripoSR oficial](https://github.com/VAST-AI-Research/TripoSR): reconstrucción desde una imagen; código y pesos con licencia MIT.
- [MediaPipe Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/python): puntos de referencia usados localmente para el registro geométrico.
- [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) se investigó anteriormente, pero su demo bloqueó la exportación por cuota. El usuario eligió la alternativa gratuita. El modelo publicado se reconstruye localmente.

## Autoría local

Se usa Python 3.12, PyTorch CUDA y la RTX 4050 de 6 GB del equipo. Los pesos y el entorno de autoría están en .impeccable/review/3d, ignorado por Git. La aplicación desplegada solo recibe el GLB terminado; no ejecuta ML ni llama a servicios externos.

Dependencias de autoría: torch/torchvision para CUDA 12.8, omegaconf 2.3.0, einops 0.7.0, transformers 4.40.2, huggingface-hub 0.25.2, trimesh, scikit-image, imageio, xatlas, moderngl y scipy. El script de reconstrucción evita compilar torchmcubes en Windows y usa scikit-image para la isosuperficie. La entrada ya tiene transparencia, por lo que no necesita un modelo de eliminación de fondo.

El registro añade mediapipe 1.2.0 y su dependencia opencv-contrib-python 5.0.0.93 al entorno de autoría. Instalar con uv pip install --python .impeccable/review/3d/venv/Scripts/python.exe mediapipe==1.2.0. Descargar el modelo oficial desde https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task a .impeccable/review/3d/model/face_landmarker.task. Ninguna de estas dependencias se incluye en la web.

Descargar config.yaml y model.ckpt desde [los pesos oficiales](https://huggingface.co/stabilityai/TripoSR/tree/main) a .impeccable/review/3d/model, y clonar el repositorio oficial a .impeccable/review/3d/TripoSR.

~~~powershell
& .impeccable/review/3d/venv/Scripts/python.exe scripts/reconstruct-avatar.py .impeccable/review/3d/TripoSR .impeccable/review/3d/model public/assets/portrait-jose.webp .impeccable/review/3d/jose-toon-raw.glb
& .impeccable/review/3d/venv/Scripts/python.exe scripts/register-avatar.py .impeccable/review/3d/jose-toon-raw.glb public/assets/portrait-jose.webp .impeccable/review/3d/model/face_landmarker.task .impeccable/review/3d/jose-registered-raw.glb
& .impeccable/review/3d/venv/Scripts/python.exe scripts/bake-avatar.py .impeccable/review/3d/jose-registered-raw.glb public/assets/portrait-jose.webp .impeccable/review/3d/jose-beard-textured.glb --profile docs/assets/avatar-rig.json
node scripts/rig-avatar.mjs .impeccable/review/3d/jose-beard-textured.glb public/assets/models/jose-avatar.glb --profile docs/assets/avatar-rig.json
~~~

Xatlas genera UVs y ModernGL hornea el atlas y sus máscaras de visibilidad. glTF Transform simplifica la malla, crea el skin y comprime geometría con Meshopt y textura con WebP. El perfil describe el registro, la iluminación y los pivotes cervicales. El GLB actual tiene 45 894 triángulos; su tamaño y hash están en docs/assets/provenance.json.

### Reparación de patillas y nuca

El checkpoint 297b320 conserva el aspecto que Jose aprobó antes de corregir los laterales. Se generó docs/assets/avatar-side-reference.webp mediante una edición local de un render del mismo modelo girado. Su prompt y sus referentes están en el sidecar. Se usa exclusivamente en las zonas defectuosas de sienes, mandíbula y nuca; no sustituye el referente frontal.

sideReference en el perfil guarda la pose YXZ, el encuadre y la calibración de color de ese render. El horneado reconstruye esa pose, comprueba su profundidad y proyecta la reparación mediante máscaras espaciales suaves. La misma referencia se adapta de forma simétrica a ambos lados. La zona de las cejas se protege para evitar duplicar sus extremos.

La geometría de pequeños salientes detrás del cuello se suaviza localmente; en las sienes solo se corrige profundidad, conservando las coordenadas frontales. El desplazamiento máximo es 0,00689 respecto a una altura de busto normalizada a 1. La reparación no añade materiales, peticiones ni pases al runtime: se incorpora al atlas existente.

scripts/render-avatar.py permite revisar tres poses y escribe sus posiciones de reposo por píxel para localizar defectos sobre la superficie:

~~~powershell
& .impeccable/review/3d/venv/Scripts/python.exe scripts/render-avatar.py .impeccable/review/3d/jose-beard-textured.glb docs/assets/avatar-rig.json .impeccable/review/3d/side-after
~~~

La comparación local del rostro central se registra en docs/assets/avatar-surface-repair.json; no representa una comparación de toda la imagen ni una medida de parecido personal.

El rig forma la cadena Body → Neck → Head. El cuello aporta el 35% del giro y la cabeza el 65% restante mediante potencias del mismo cuaternión. El pivote superior está bajo la mandíbula, a altura 0,31 y profundidad -0,02 en coordenadas normalizadas; el inferior está a altura 0,16. La transición se amplía a través de la camisa y el cuello para evitar compresión brusca. Toda la cara, incluida la mandíbula, queda rígida por encima de 0,36.

### Contorno mandibular y volumen posterior

El checkpoint `4530f42` conserva el estado previo a esta corrección. `shapeRepair` en el perfil controla un suavizado localizado de la cara inferior de la mandíbula y la reducción del volumen posterior de cuello/collar. El suavizado continuo en tres ejes redondea el borde plano reconstruido; su máscara termina por debajo de la boca. La corrección posterior une progresivamente cráneo, nuca y espalda, protegiendo la cara anterior del cuello y los hombros exteriores. Las coordenadas originales de apariencia conservan el registro de la reparación lateral sobre la superficie corregida.

La mandíbula usa 90 iteraciones de relajación con factor 0,4. El volumen posterior se limita por un perfil interpolado y se suaviza con 60 iteraciones de factor 0,35. Estos procesos se ejecutan solo durante la autoría; la web sigue dibujando un material y una malla. El modelo comprimido ocupa 1 095 096 bytes. El rig y los límites de movimiento no cambian.

Añadir `--diagnostic` al renderizador genera también vistas superior, inferior, de perfil y posterior; `--clay` muestra la geometría sin textura. Las vistas de perfil y posterior son inspecciones de la malla, fuera de los límites interactivos. Se verificaron las poses habituales y la cabeza levantada, además de los cuatro giros extremos sobre la malla comprimida mediante las pruebas existentes.

### Continuidad inferior de la barba

El checkpoint `370ab2c` guarda el progreso anterior a esta reparación. `beardReference` guarda una vista elevada de autoría (pitch -0,60 radianes), su encuadre y la referencia `docs/assets/avatar-beard-reference.webp`. Se creó con ImageGen para completar exclusivamente el pelo corto ausente bajo las esquinas mandibulares y el mentón; su prompt y fuentes se guardan en el sidecar. Esta pose de autoría expone la superficie inferior, sin ampliar los límites interactivos.

El atlas aplica esa referencia con profundidad, orientación de la superficie, máscara anatómica y selección de color de pelo. Las transiciones se difuminan hacia la barba existente y mantienen limpia la parte baja del cuello. La corrección se hornea después de la reparación lateral. Ambas proyecciones comparten el mismo prepaso de profundidad parametrizado. El GLB sigue usando un material, una textura y una llamada de dibujo.

La comparación de las superficies antes y después da distancia geométrica máxima 0,0 (docs/assets/avatar-beard-repair.json): el cambio afecta a la apariencia. Añadir `--beard-diagnostic` al renderizador permite revisar la cara inferior en la misma pose de autoría.

## Runtime y validación

- Carga diferida al aproximarse al viewport; retrato visible antes de WebGL y en caso de fallo.
- Yaw máximo ±26°, pitch ±14°, saturación suave e interpolación Quaternion.slerp con 1-exp(-14*dt). Los límites se moderaron para evitar poses diagonales forzadas.
- En móvil, la posición del centro del retrato respecto al viewport controla una inclinación de hasta ±14° y un giro lateral de hasta ±8°. El recorrido es continuo y reversible: mira arriba al entrar, al frente en el centro y abajo al salir. No se captura el gesto ni se bloquea el scroll nativo.
- La selección depende de hover/pointer, no del ancho. En equipos híbridos, tocar cambia a scroll y mover el ratón vuelve al cursor. Se recalcula al cambiar el tamaño del viewport, incluido el cambio de orientación.
- Iluminación ilustrada precalculada y material unlit, una llamada de dibujo, sin postprocesado ni sombras en tiempo real; DPR máximo 1,75.
- Render bajo demanda: para al estabilizarse, al ocultarse el documento o al salir del viewport. Limpieza de recursos GPU al navegar.
- Movimiento reducido: pose frontal estática; imagen accesible sin controles que no tengan una acción.
- Pruebas de volumen, pesos normalizados, cuello y hombros, continuidad de los ángulos, límites de overscroll, respuesta independiente del refresco, selección táctil/ratón y limpieza al navegar. El validador glTF no inspecciona el códec Meshopt internamente; su decodificación se comprueba en las pruebas y el navegador.

El chunk diferido de Three.js supera el umbral genérico de Vite de 500 KB sin comprimir. No se ocultó ese aviso. Las medidas de RAF tomadas durante automatización no son una garantía de FPS para todos los equipos. La vista móvil se comprueba por tamaño de viewport; no sustituye un ensayo en un teléfono físico.

## Red local

Astro escucha siempre en 0.0.0.0:4321. La IP Wi-Fi verificada en esta sesión es http://10.0.0.12:4321/; puede cambiar por DHCP. El móvil debe estar en la misma red. No se cambió el firewall ni el router.

## Punto de recuperación

Antes de aplicar la fotografía se creó el commit 2b61b5b: feat: add interactive 3D portrait and LAN preview. Conserva el estado anterior completo.
