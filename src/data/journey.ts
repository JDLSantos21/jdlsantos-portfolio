export interface JourneyRole {
  title: string;
  period?: string;
  description: string;
}

export interface JourneyStage {
  id: string;
  year: string;
  period: string;
  organization: string;
  logo: string;
  current?: boolean;
  roles: JourneyRole[];
  project?: { href: string; label: string };
}

// Sources and the date precedence between the owner's CV and screenshot are
// recorded in docs/journey-sources.md. Do not infer unverified impact metrics.
export const journey: JourneyStage[] = [
  {
    id: 'agua-lily',
    year: '2019',
    period: 'ago. 2019 — abr. 2026',
    organization: 'Agua & Hielo Lily S.R.L.',
    logo: '/images/agua-lily.png',
    roles: [
      {
        title: 'Líder de tecnología',
        description: 'Desarrollo del software empresarial para inventario, pedidos, clientes, combustible y activos. Aplicaciones web y móviles para la operación, administración de servidores y despliegue de servicios.',
      },
    ],
    project: { href: '/projects/agualily-app', label: 'Conoce el sistema que desarrollé' },
  },
  {
    id: 'unapec',
    year: '2024',
    period: 'Culminación · dic. 2024',
    organization: 'Universidad APEC',
    logo: '/images/unapec.png',
    roles: [
      {
        title: 'Ingeniería de Software',
        description: 'Culminación de la carrera en UNAPEC, donde cursé mi formación universitaria entre enero de 2020 y diciembre de 2024.',
      },
    ],
  },
  {
    id: 'qik',
    year: '2026',
    period: 'abr. 2026 — actualidad',
    organization: 'Qik Banco Digital Dominicano',
    logo: '/images/qik.png',
    current: true,
    roles: [
      {
        title: 'Back End Developer',
        description: 'Desarrollo backend en banca digital. Una nueva etapa profesional en modalidad híbrida y a jornada completa.',
      },
    ],
  },
];
