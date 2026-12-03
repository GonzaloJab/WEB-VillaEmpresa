// Dirección pública del sitio. Se usa en las URL canónicas, el sitemap, robots.txt y los datos
// estructurados, así que debe ser la dirección en la que se publica de verdad: `npm run publicar`
// la indica con la variable SITIO_URL; sin ella se usa el dominio propio.
const url = (process.env.SITIO_URL || 'https://villaempresa.com').replace(/\/+$/, '');

// Datos generales del sitio, tomados de villaempresa.com
export const sitio = {
  nombre: 'Villaempresa',
  razon: 'Villa Empresa',
  lema: 'Grupo de empresas dedicadas a su negocio',
  url,
  // Carpeta en la que se publica dentro del dominio: '' en la raíz, '/WEB-VillaEmpresa' en github.io.
  base: new URL(url).pathname.replace(/\/+$/, ''),
  telefono: { texto: '983 219 383', enlace: 'tel:+34983219383' },
  fax: '983219379',
  email: 'info@villaempresa.com',
  direccion: {
    calle: 'Plaza Juan de Austria Nº 7, entreplanta',
    ciudad: 'Valladolid',
    cp: '47006',
    pais: 'España',
  },
  mapa: 'https://maps.google.com/maps?q=Plaza%20Juan%20de%20Austria%207%2C%2047006&t=m&z=14&output=embed&iwloc=near',
  comoLlegar: 'https://www.google.com/maps/search/?api=1&query=Plaza%20Juan%20de%20Austria%207%2C%2047006%20Valladolid',
};

// Cada servicio admite un campo opcional `imagen` (p. ej. '/recursos/img/seguros.jpg'):
// si existe, la tarjeta usa esa foto de fondo en lugar del degradado.
export const servicios = [
  {
    ruta: '/servicios/correduria-de-seguros/',
    nombre: 'Correduría de Seguros',
    icono: 'escudo',
    resumen:
      'Asesoramos en todo tipo de cobertura de riesgos particulares y de empresas, para que su patrimonio no sufra pérdidas irreparables.',
  },
  {
    ruta: '/servicios/gestoria-y-asesoria/',
    nombre: 'Gestoría y Asesoría',
    icono: 'documento',
    resumen:
      'Nuestros servicios aportan un asesoramiento integral a las empresas. Tratamos las diferentes áreas que rodean a todo negocio.',
  },
  {
    ruta: '/servicios/bufete-de-abogados/',
    nombre: 'Bufete de Abogados',
    icono: 'balanza',
    // PENDIENTE: en la web original este texto era «Lorem ipsum». Sustituir por el texto definitivo.
    resumen: 'Le asesoramos en temas jurídicos, tanto a particulares como a empresas.',
  },
];

export const navegacion = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/quienes-somos/', texto: 'Quiénes somos' },
  { ruta: '/servicios/', texto: 'Servicios', hijos: servicios.map((s) => ({ ruta: s.ruta, texto: s.nombre })) },
  { ruta: '/contacto/', texto: 'Contacto' },
];

export const legales = [
  { ruta: '/aviso-legal/', texto: 'Aviso legal' },
  { ruta: '/privacidad/', texto: 'Política de Privacidad' },
  { ruta: '/cookies/', texto: 'Política de Cookies' },
];
