import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

export async function getPublishedProjects() {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.sort((a, b) => Number(b.data.featured) - Number(a.data.featured) || b.data.priority - a.data.priority || b.data.id - a.data.id);
}

export function projectImage(project: Project) {
  const image = project.data.image;
  if (typeof image !== 'string') return image.src;
  return /\.[a-z0-9]+$/i.test(image) ? image : `${image}.webp`;
}

export const projectType: Record<string, string> = {
  mobile: 'Aplicación móvil', app: 'Aplicación de escritorio', desktop: 'Aplicación de escritorio', web: 'Sitio web', api: 'Backend & arquitectura', library: 'Librería', other: 'Proyecto',
};

export const projectStatus: Record<string, string> = {
  maintained: 'En mantenimiento', completed: 'Completado', 'in-progress': 'En desarrollo', archived: 'Archivado', planned: 'En planificación',
};

export const caseNotes: Record<string, { name: string; summary: string; focus: string; context: string; decisions: string[]; tone: string }> = {
  'campus-unapec': {
    name: 'Campus UNAPEC', summary: 'La vida universitaria, un poco más simple.', focus: 'Producto móvil · React Native · Expo',
    context: 'Una aplicación no oficial para reunir horarios, calificaciones y servicios académicos de UNAPEC en una experiencia móvil nativa.',
    decisions: ['Reunir la información académica en una navegación pensada para el teléfono.', 'Dar prioridad a las consultas frecuentes: horario, calificaciones y progreso académico.', 'Incorporar notificaciones y preferencias de tema a la experiencia diaria.'], tone: 'campus',
  },
  'agualily-app': {
    name: 'Agua Lily', summary: 'El trabajo diario, conectado.', focus: 'Software de escritorio · Tauri · React',
    context: 'Un sistema de gestión operativa para una empresa de purificación y distribución de agua, con inventario, combustible, activos y caja en una misma aplicación.',
    decisions: ['Usar Tauri para llevar la interfaz de React al escritorio.', 'Organizar los módulos alrededor de las operaciones de la empresa.', 'Incorporar permisos por rol para las distintas responsabilidades del equipo.'], tone: 'lily',
  },
  'agualily-gestion': {
    name: 'Agua Lily Móvil', summary: 'La operación también va contigo.', focus: 'Aplicación interna · React Native · Expo',
    context: 'La aplicación móvil de uso interno para gestionar pedidos y equipos de Agua & Hielo Lily y facilitar el seguimiento del trabajo diario.',
    decisions: ['Llevar la gestión de pedidos al dispositivo del equipo.', 'Conectar los flujos de equipos y operaciones en una aplicación interna.', 'Construir la interfaz con React Native, Expo y TypeScript.'], tone: 'lily',
  },
  'agualily-web': {
    name: 'Agua Lily Web', summary: 'Del servicio al seguimiento.', focus: 'Experiencia web · React · TypeScript',
    context: 'La web de Agua & Hielo Lily presenta sus servicios y permite a sus clientes consultar el seguimiento de pedidos y solicitar servicios.',
    decisions: ['Dar a los clientes un punto de acceso a los servicios de la empresa.', 'Incluir el seguimiento de pedidos dentro de la experiencia web.', 'Adaptar la presentación a distintos tamaños de pantalla.'], tone: 'web',
  },
  'erp-clean-architecture-api': {
    name: 'ERP API', summary: 'Una base sólida para crecer.', focus: 'API REST · Clean Architecture · TypeScript',
    context: 'Un backend empresarial que separa reglas de negocio e infraestructura mediante Clean Architecture y Domain-Driven Design.',
    decisions: ['Mantener las dependencias orientadas hacia el dominio.', 'Usar interfaces de repositorio e inyección de dependencias para separar responsabilidades.', 'Modelar las reglas de negocio con entidades y objetos de valor.'], tone: 'api',
  },
};
