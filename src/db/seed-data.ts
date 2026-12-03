import type { GradoInput, SectionData, SectionKey } from '../lib/schemas';

const drive = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const HORARIOS = drive('1P6Rnx8ohIclvqkMCDDYQVMLW-Euh2UGX');
const EXAMENES = drive('1O6vdkFmRCrAklRI9MrF4EwQMxv8n5Mnp');

export const seedData: { sections: { [K in SectionKey]: SectionData<K> }; grados: GradoInput[] } = {
  sections: {
    avisos: [],
    equipo: [],
    'nuevos-alumnos': {
      titulo: 'Ayuda para los nuevos alumnos',
      enlaces: [
        { texto: 'Campus Virtual', descripcion: 'Cómo acceder al Campus Virtual', url: drive('18PR8xa5OnMqiQKE9ewmemop-bSNelNT0') },
        { texto: 'Correo institucional', descripcion: 'Cómo crear el correo institucional', url: drive('1yeWbErgBtDeB3iA8ES_ZaAlGpaCihbaG') },
        { texto: 'Documentación en la nube', descripcion: 'Cómo utilizar la nube para la documentación', url: drive('1FjVcGYJLZqOEZn_kG11K-sZDvQmhI1ho') },
        { texto: 'Servicios universitarios', descripcion: 'Cómo acceder a los servicios universitarios', url: drive('172WRHAaRQIlyd5OjhaJFqsuZBDCIlKqY') },
      ],
    },
    documentos: {
      grupos: [
        {
          titulo: 'Documentos institucionales',
          documentos: [
            { titulo: 'Estatutos Sociales', url: drive('1IuRpa4Y2peJyOc3FNQ6oFOalP5E_wc8w') },
            { titulo: 'Normas de nuestra sede', url: drive('18XmtTjaGsnE30Cu6Pq5DsRazI6VT1nEh') },
            { titulo: 'Reglamento de asistencia a reuniones', url: drive('1zQoB3TJiu60L3RJ8qmCG19YnotcoMEoW') },
          ],
        },
        {
          titulo: 'Reglamentos de la ULL',
          documentos: [
            { titulo: 'Reglamento de Evaluación y Calificación (julio 2023)', url: drive('1u6ZoBJjfMK6CKycOCExhcFDsrfbBOQt6') },
            { titulo: 'Directrices generales para la elección de delegados', url: drive('1gm2DWnL3Y2hkGeZgDH8u-3rhHZuk4g43') },
          ],
        },
      ],
    },
    'sobre-nosotros': {
      texto: [
        'La Delegación de Estudiantes de Ingenierías Industriales de la Universidad de La Laguna, tal y como la conocemos hoy, nace a mediados del curso 2023-2024, impulsada por parte del equipo que actualmente la conforma.',
        'Desde entonces, hemos crecido y evolucionado con un objetivo claro: estar al lado del estudiantado. Trabajamos por y para ustedes, porque también somos estudiantes, y entendemos de primera mano las dificultades y retos que pueden surgir a lo largo del camino universitario.',
        'Si tienes un problema, una duda o necesitas apoyo, puedes contar con nosotras y nosotros. Haremos todo lo posible por ayudarte y buscar soluciones, porque probablemente ya hemos vivido experiencias similares… y estamos aquí para acompañarte.',
      ].join('\n\n'),
    },
    contacto: {
      email: 'delindus@ull.edu.es',
      instagramUrl: 'https://instagram.com/deii_ull',
      aula: 'Aula P2.02',
      direccion:
        'Aula P2.02, Escuela Superior de Ingeniería y Tecnología (ESIT), Universidad de La Laguna. Apartado 456. Camino San Francisco de Paula, 19, 38203, San Cristóbal de La Laguna, Santa Cruz de Tenerife.',
      horarioAtencion: 'Consultar en el aula',
      formContactoUrl: 'https://forms.gle/4t9dG1npe8mut1H68',
      formUneteUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfaUvi3sBwkjUB8k9bWztsz_i83lb-eBCjDb05XFmnle7Lb4Q/viewform',
    },
    pie: {
      nombreLegal: 'Delegación de Estudiantes de Ingenierías Industriales de la Universidad de La Laguna',
      nci: 'G1/S1/27882-25/TF',
      cif: 'G25901059',
    },
  },
  grados: [
    {
      slug: 'gieia',
      siglas: 'GIEIA',
      nombre: 'Grado en Ingeniería Electrónica Industrial y Automática',
      descripcion:
        'Todo lo necesario sobre el Grado en Ingeniería Electrónica Industrial y Automática: horarios, exámenes, guía docente y curso cero.',
      enlaces: [
        { texto: 'Horarios', url: HORARIOS },
        { texto: 'Calendario de exámenes', url: EXAMENES },
        {
          texto: 'Guía docente',
          url: 'https://www.ull.es/apps/guias/guias/view_degree/Grado%20en%20Ingeniería%20Electrónica%20Industrial%20y%20Automática/',
        },
        { texto: 'Curso cero', url: 'https://www.ull.es/grados/ingenieria-electronica-industrial-automatica/curso-cero-de-matematicas/' },
      ],
    },
    {
      slug: 'gim',
      siglas: 'GIM',
      nombre: 'Grado en Ingeniería Mecánica',
      descripcion: 'Todo lo necesario sobre el Grado en Ingeniería Mecánica: horarios, exámenes, guía docente y curso cero.',
      enlaces: [
        { texto: 'Horarios', url: HORARIOS },
        { texto: 'Calendario de exámenes', url: EXAMENES },
        { texto: 'Guía docente', url: 'https://www.ull.es/apps/guias/guias/view_degree/Grado%20en%20Ingeniería%20Mecánica/' },
        { texto: 'Curso cero', url: 'https://www.ull.es/grados/ingenieria-mecanica/curso-cero-de-matematicas/' },
      ],
    },
  ],
};
