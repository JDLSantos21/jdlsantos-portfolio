# Trayectoria: fuentes y decisiones

Checkpoint previo: `fe26a87`, rama `codex/portfolio-atmosphere`.

- Captura de experiencia suministrada por el propietario el 3 de noviembre de 2026: Qik Banco Digital Dominicano, Back End Developer, abril de 2026–actualidad, jornada completa e híbrido. Agua & Hielo Lily S.R.L., etapa agosto de 2019–abril de 2026, con el cargo agrupado como líder de tecnología.
- `public/CV.pdf`: analista de calidad de software en Agua & Hielo Lily, agosto de 2019–febrero de 2022; líder de tecnología desde febrero de 2022. Se usa la fecha de cierre de abril de 2026 de la captura más reciente, en lugar del «Presente» del CV anterior. Responsabilidades: pruebas funcionales e integración, interfaces, desarrollo del software empresarial, aplicaciones web/móviles, servidores y despliegues. No se publica la métrica de impacto del CV.
- El mismo CV indica Ingeniería de Software en UNAPEC, enero de 2020–diciembre de 2024, finalizada. Se rotula como culminación académica; no se presupone una fecha de ceremonia de graduación.
- [Perfil público de LinkedIn](https://do.linkedin.com/in/jdlsantos21), consultado mediante su resultado indexado: Qik como empresa actual y Universidad APEC, 2020–2024. El perfil completo requiere iniciar sesión en el navegador. No se atribuyen al perfil responsabilidades que no mostró.
- `src/components/ui/AboutMe.tsx`, contenido anterior del propietario: graduación en Ingeniería de Software en Universidad APEC en 2024.

El propietario confirmó expresamente: «Solo líder de tecnología, como en la captura». Se presenta Agua Lily como una sola etapa de líder de tecnología, agosto de 2019–abril de 2026, sin subdividir cargos. Esta confirmación y la captura prevalecen sobre la cronología de cargos del CV anterior. Las responsabilidades se resumen del CV sin métricas de impacto. Contenido centralizado en `src/data/journey.ts` para corregirlo sin rehacer la interfaz.

Los tres logos de `public/images/` fueron suministrados por el propietario. Se muestran íntegros, con espacio reservado y fondo blanco para su legibilidad en ambos temas.

La línea luminosa toma como referencia únicamente el neón vertical de las capturas y la [web de Eve Kayser](https://www.evekayser.com.br/). Su versión textual pública pudo consultarse; el navegador local no pudo abrirla por un error TLS, por lo que no se afirma haber inspeccionado su implementación animada en vivo. La disposición, el contenido y el código de esta sección son propios del portfolio.

La implementación usa [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) ya incluido en la dependencia GSAP del proyecto: progreso ligado al scroll, reversible y con suavizado de 0,45 s. El propietario aclaró que el halo debe expandirse verticalmente: el segmento se alarga de 48 a 192 px sin cambiar su anchura de 4 px. [Lenis 1.3.27](https://github.com/darkroomengineering/lenis) añade inercia suave a la rueda del ratón; el gesto táctil conserva su comportamiento nativo. Con movimiento reducido, no hay inercia y la línea queda completa y estática. La información existe en el HTML inicial, con o sin JavaScript.
