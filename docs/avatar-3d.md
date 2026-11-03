# Avatar 3D — reconstrucción e implementación

El retrato ahora usa geometría volumétrica, articulaciones y render WebGL con Three.js. El seguimiento no cambia imágenes ni inclina un plano: gira la malla de la cabeza alrededor del cuello, con el torso fijo. El saludo con brazo se retiró tras la revisión del usuario.

## Investigación y decisión

- [Three.js SkinnedMesh](https://threejs.org/docs/pages/SkinnedMesh.html): permite deformar una malla con un esqueleto y pesos por vértice.
- [Quaternion](https://threejs.org/docs/pages/Quaternion.html): permite interpolar la rotación continuamente, evitando cambios discretos de pose.
- [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html): carga glTF/GLB con skinning, texturas WebP y geometría Meshopt.
- [TripoSR oficial](https://github.com/VAST-AI-Research/TripoSR): reconstrucción local de geometría desde una imagen; código y pesos con licencia MIT.
- [TRELLIS.2 oficial](https://github.com/microsoft/TRELLIS.2): se probó su demo; generó una representación, pero Hugging Face impidió exportarla por cuota. El usuario eligió continuar con la alternativa gratuita. Ningún asset publicado depende de esa demo ni de una API externa.

Se ejecutó TripoSR en la RTX 4050 de 6 GB de este equipo. El modelo frontal se reconstruyó desde `public/assets/portrait-smile.webp`. Para separar el saludo de la cara se generó una referencia de mano/antebrazo (`docs/assets/avatar-hand-reference.png`) y se reconstruyó por separado. Su prompt está embebido en el PNG.

**Límite de fidelidad:** es una reconstrucción aproximada desde una ilustración frontal; las superficies laterales y posteriores se infieren. No se dispone del modelo original del personaje. No es un escaneo ni una reproducción geométrica exacta.

## Pipeline local

1. Reconstrucción de malla con TripoSR y PyTorch CUDA, usando precisión mixta. La extracción de isosuperficie usa scikit-image en CPU para evitar compilar una extensión CUDA en Windows.
2. Xatlas genera UVs. ModernGL hornea una textura continua: conserva colores inferidos para laterales/posterior y proyecta detalle de la ilustración en la cara. La mezcla es gradual; no hay materiales superpuestos ni planos de retrato.
3. glTF Transform simplifica geometría, crea los pesos de cuello/muñeca, codifica las texturas a WebP y comprime geometría con Meshopt.
4. El portfolio sirve únicamente los GLB terminados. Python, PyTorch y los pesos de ML son herramientas locales de autoría; no forman parte de la aplicación desplegada.

```powershell
# Entorno local de autoría (Python 3.12); todos estos directorios están ignorados.
uv venv --python 3.12 .impeccable/review/3d/venv
uv pip install --python .impeccable/review/3d/venv/Scripts/python.exe torch torchvision --index-url https://download.pytorch.org/whl/cu128
uv pip install --python .impeccable/review/3d/venv/Scripts/python.exe omegaconf==2.3.0 einops==0.7.0 transformers==4.40.2 huggingface-hub==0.25.2 trimesh scikit-image imageio xatlas moderngl scipy
git clone --depth 1 https://github.com/VAST-AI-Research/TripoSR.git .impeccable/review/3d/TripoSR
```

Descargar `config.yaml` y `model.ckpt` desde [los pesos oficiales](https://huggingface.co/stabilityai/TripoSR/tree/main) a `.impeccable/review/3d/model`. Después:

```powershell
& .impeccable/review/3d/venv/Scripts/python.exe scripts/reconstruct-avatar.py .impeccable/review/3d/TripoSR .impeccable/review/3d/model public/assets/portrait-smile.webp .impeccable/review/3d/front.glb
& .impeccable/review/3d/venv/Scripts/python.exe scripts/bake-avatar.py .impeccable/review/3d/front.glb public/assets/portrait-smile.webp .impeccable/review/3d/front-textured.glb
node scripts/rig-avatar.mjs .impeccable/review/3d/front-textured.glb public/assets/models/jose-avatar.glb

& .impeccable/review/3d/venv/Scripts/python.exe scripts/reconstruct-avatar.py .impeccable/review/3d/TripoSR .impeccable/review/3d/model docs/assets/avatar-hand-reference.png .impeccable/review/3d/hand.glb
& .impeccable/review/3d/venv/Scripts/python.exe scripts/bake-avatar.py .impeccable/review/3d/hand.glb docs/assets/avatar-hand-reference.png .impeccable/review/3d/hand-textured.glb --hand
node scripts/rig-avatar.mjs .impeccable/review/3d/hand-textured.glb public/assets/models/jose-hand.glb --hand
```

Las referencias deben conservar transparencia. Las herramientas de autoría pueden usar varios GB de disco; la inferencia y el UV packing pueden tardar minutos en un portátil. No hacen falta cuentas ni servicios de pago.

## Runtime

| Recurso | Triángulos | Bytes |
| --- | ---: | ---: |
| Cabeza/torso | 49 280 | 1 097 164 |
| Mano/antebrazo | 13 066 | 479 452 |

- `portrait.ts` mantiene los eventos y carga dinámicamente `portrait-scene.ts` al aproximarse al viewport.
- Rotación objetivo continua: yaw hasta ±28°, pitch hasta ±18°; saturación suave mediante tangente hiperbólica.
- Suavizado exponencial `1-exp(-14*dt)` y `Quaternion.slerp`, independiente de la frecuencia de refresco.
- No se carga ni se renderiza el brazo. El seguimiento de la cabeza funciona sin un control de saludo.
- Iluminación Lambert con textura horneada, sin sombras en tiempo real, postprocesado ni mapas de reflexión. Una sola llamada de dibujo. DPR limitado a 1,75.
- Compilación de shaders y subida de texturas antes de mostrar el canvas. La imagen sonriente cubre la carga y los fallos de WebGL.
- Render bajo demanda: cesa al estabilizarse, fuera del viewport o con el documento oculto. Limpia observadores, RAF, geometría, materiales, texturas, ImageBitmap y contexto al navegar.
- Movimiento reducido: pose frontal estática. La escena tiene semántica de imagen y no añade controles sin una acción.

## Validación y límites

18 pruebas cubren contacto, ángulos continuos, límites, independencia del refresco, decodificación del GLB, normalización de pesos, volumen real y separación de cabeza/torso en las coordenadas de skinning. El validador glTF no encontró errores ni warnings; informa que no inspecciona internamente la extensión Meshopt, que sí se decodifica en las pruebas y en el navegador.

El módulo Three.js se carga aparte y supera el umbral genérico de 500 KB sin comprimir de Vite; la web conserva un retrato visible antes de cargarlo. No se cambió el umbral para ocultar el aviso. Las métricas de desarrollo registran FPS observados por RAF; no son una garantía para todos los dispositivos. No se ha probado un teléfono físico ni se ha emulado la preferencia de movimiento reducido del sistema.

## Revisión posterior: cara y brazo

Se retiró el brazo y su GLB del sitio. La proyección de detalle se restringió a ojos, nariz y boca: las orejas y el borde de la mandíbula conservan su albedo reconstruido para evitar dibujar una segunda oreja sobre la mejilla. Los pasos y la referencia de mano anteriores quedan como registro del proceso, no como assets cargados por la web.

El servidor local escucha en 0.0.0.0:4321 por configuración de Astro. La URL Wi-Fi verificada en esta sesión es http://10.0.0.12:4321/; puede cambiar con DHCP. No se modificó el firewall ni el router.
