import { sitio, servicios } from './sitio.mjs';
import { boton, foto, icono, portada, tarjetasServicios, cifras, esc } from './plantilla.mjs';

const ALT_FOTO = 'Profesional con traje que sostiene en la mano iconos luminosos de personas';
const AREAS = ['Fiscal', 'Contable', 'Laboral', 'Mercantil', 'Jurídico'];
const servicio = (slug) => servicios.find((s) => s.ruta.includes(slug));

const listaCifras = (seguros) => [
  { valor: '+60', texto: 'Años a su servicio' },
  { valor: String(servicios.length), texto: 'Ramas de servicio' },
  { valor: String(seguros.length), texto: 'Tipos de seguro' },
  { valor: String(AREAS.length), texto: 'Áreas de asesoramiento' },
];

const cinta = (elementos) => {
  const pista = (oculta) =>
    `<ul class="cinta__pista"${oculta ? ' aria-hidden="true"' : ''}>${elementos.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>`;
  return `<div class="cinta">${pista(false)}${pista(true)}</div>`;
};

const bloqueExperiencia = (seguros) => `
<section class="seccion seccion--oscura">
  <div class="contenedor">
    <div class="encabezado">
      <div class="revelar">
        <p class="etiqueta etiqueta--oscura">Quiénes somos</p>
        <h2>Más de 60 años de experiencia nos avalan</h2>
      </div>
      <p class="cita revelar">Queremos destacar la agilidad e inmediatez en la atención al cliente, debida en gran parte a la moderna estructura informática de la que disponemos.</p>
    </div>
    ${cifras(listaCifras(seguros))}
  </div>
</section>`;

function inicio(seguros) {
  return `
<section class="heroe">
  <div class="contenedor heroe__contenido">
    <p class="etiqueta etiqueta--oscura revelar">Más de 60 años a su servicio</p>
    <h1 class="revelar">Grupo de empresas dedicadas a su negocio</h1>
    <p class="heroe__entrada revelar">Desde Villa Empresa le damos la bienvenida a nuestra página web, desde aquí pretendemos dar a conocer tanto a particulares como a empresas nuestros servicios.</p>
    <div class="heroe__acciones revelar">
      ${boton('Saber más', '/quienes-somos/')}
      <ul class="heroe__datos">
        <li><span>Teléfono</span><a href="${sitio.telefono.enlace}">${sitio.telefono.texto}</a></li>
        <li><span>Email</span><a href="mailto:${sitio.email}">${sitio.email}</a></li>
      </ul>
    </div>
  </div>
  <div class="heroe__franja">
    <div class="contenedor">
      ${cinta([...servicios.map((s) => s.nombre), ...seguros.map((s) => s.titulo)])}
    </div>
  </div>
</section>

<section class="seccion">
  <div class="contenedor">
    <div class="encabezado">
      <div class="revelar">
        <p class="etiqueta">Servicios</p>
        <h2>Más de 60 años a su servicio</h2>
      </div>
      <div class="revelar">${boton('Todos los servicios', '/servicios/', 'boton--oscuro')}</div>
    </div>
    ${tarjetasServicios('h3')}
  </div>
</section>

<section class="seccion seccion--ajustada">
  <div class="contenedor mitades">
    <div class="mitades__imagen revelar">
      ${foto({ alt: ALT_FOTO, tamanos: '(max-width: 1000px) 100vw, 660px' })}
    </div>
    <div class="mitades__texto">
      <div class="revelar">
        <p class="etiqueta">Bienvenida</p>
        <h2>Bienvenido/a a nuestra web</h2>
        <p class="texto-grande">A través de nuestra correduría de seguros le garantizamos una máxima cobertura afín con sus necesidades. Si usted tiene una empresa le asesoramos en temas jurídicos, laborales, fiscales, contables y ofrecemos todos los servicios referidos a estas materias.</p>
      </div>
      <ul class="ventajas">
        <li class="ventaja revelar">
          <span class="ventaja__icono">${icono('persona')}</span>
          <div>
            <h3>Particulares</h3>
            <p>Máxima cobertura afín con sus necesidades.</p>
          </div>
        </li>
        <li class="ventaja revelar">
          <span class="ventaja__icono">${icono('edificio')}</span>
          <div>
            <h3>Empresas</h3>
            <p>Temas jurídicos, laborales, fiscales y contables.</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>
${bloqueExperiencia(seguros)}`;
}

function quienesSomos(seguros) {
  return `${portada({
    etiqueta: 'Quiénes somos',
    titulo: 'Quiénes somos',
    entrada: 'Más de 60 años de experiencia nos avalan.',
  })}

<section class="seccion seccion--ajustada">
  <div class="contenedor">
    <div class="imagen-ancha revelar">
      ${foto({ alt: ALT_FOTO, diferida: false })}
    </div>
  </div>
</section>

<section class="seccion seccion--ajustada">
  <div class="contenedor pasos">
    <div class="pasos__titulo revelar">
      <p class="etiqueta">A su servicio</p>
      <h2>Cobertura, asesoramiento y atención</h2>
      <p>Si su negocio necesita asesores especializados, no dude en contactar con nosotros o acudir a nuestra oficina.</p>
    </div>
    <ol class="pasos__lista">
      <li class="paso revelar">
        <p class="paso__marca"><span>01</span><span>Cobertura</span></p>
        <h3>Máxima cobertura</h3>
        <p>A través de nuestra Correduría de Seguros le garantizamos una máxima cobertura afín con sus necesidades.</p>
      </li>
      <li class="paso revelar">
        <p class="paso__marca"><span>02</span><span>Asesoramiento</span></p>
        <h3>Asesoramiento a empresas</h3>
        <p>Si usted tiene una empresa le asesoramos en temas jurídicos, laborales, fiscales, contables y ofrecemos todos los servicios referidos a estas materias.</p>
      </li>
      <li class="paso revelar">
        <p class="paso__marca"><span>03</span><span>Atención</span></p>
        <h3>Agilidad e inmediatez</h3>
        <p>Queremos destacar la agilidad e inmediatez en la atención al cliente, debida en gran parte a la moderna estructura informática de la que disponemos.</p>
      </li>
    </ol>
  </div>
</section>

<section class="seccion seccion--oscura">
  <div class="contenedor">
    ${cifras(listaCifras(seguros))}
  </div>
</section>

<section class="seccion">
  <div class="contenedor">
    <div class="encabezado">
      <div class="revelar">
        <p class="etiqueta">Servicios</p>
        <h2>Nuestros servicios</h2>
      </div>
    </div>
    ${tarjetasServicios('h3')}
  </div>
</section>`;
}

function paginaServicios() {
  return `${portada({
    etiqueta: 'Servicios',
    titulo: 'Servicios',
    entrada: 'Más de 60 años de experiencia nos avalan. Actualmente nuestros servicios se diferencian en las siguientes ramas:',
  })}

<section class="seccion seccion--ajustada">
  <div class="contenedor">
    ${tarjetasServicios('h2')}
  </div>
</section>`;
}

const accionContacto = () => boton('Contacto', '/contacto/');

function correduria(seguros) {
  const s = servicio('correduria');
  return `${portada({
    titulo: s.nombre,
    entrada:
      'Asesoramos en todo tipo de cobertura de riesgos particulares y de empresas, para que su patrimonio no sufra unas pérdidas irreparables.',
    centrada: true,
    accion: accionContacto(),
  })}

<section class="seccion seccion--ajustada">
  <div class="contenedor resumen">
    <h2 class="revelar">Nuestra labor</h2>
    <div class="revelar">
      <p class="texto-grande">Nuestra labor profesional se sustenta en una clara vocación de servicio y atención al cliente desde la más rigurosa independencia respecto a las entidades aseguradoras en las que colocamos los riesgos.</p>
      <p>Analizamos de forma objetiva las posibilidades que ofrece el mercado asegurador para ofrecer a los intereses de nuestros clientes coberturas de seguro en las que la relación precio-calidad sea óptima y adecuada a sus necesidades y características. Representamos a nuestros clientes ante las entidades aseguradoras y nos ocupamos del seguimiento de las pólizas suscritas al objeto de que la eficacia de las mismas no se vea mermada por el paso del tiempo y la nueva aparición en el mercado de productos tecnológicamente superiores y más adecuados. Asesoramos, asistimos y tramitamos los posibles siniestros vigilando que las resoluciones de las entidades aseguradoras se ciñan en todo caso a los términos pactados en las pólizas.</p>
    </div>
  </div>
</section>

<section class="seccion seccion--ajustada">
  <div class="contenedor preguntas">
    <div class="preguntas__titulo revelar">
      <p class="etiqueta">Seguros</p>
      <h2>Coberturas</h2>
    </div>
    <div class="acordeon revelar">
      ${seguros
        .map(
          (seguro, i) => `<details${i === 0 ? ' open' : ''}>
        <summary>${esc(seguro.titulo)}</summary>
        <div class="acordeon__contenido">${seguro.html}</div>
      </details>`,
        )
        .join('\n      ')}
    </div>
  </div>
</section>`;
}

function gestoria() {
  const s = servicio('gestoria');
  return `${portada({
    titulo: s.nombre,
    entrada:
      'Nuestros servicios aportan un asesoramiento integral a las empresas. Tratamos las diferentes áreas que rodean a todo negocio: fiscal, contable, laboral, mercantil y jurídico.',
    centrada: true,
    accion: accionContacto(),
  })}

<section class="seccion seccion--ajustada">
  <div class="contenedor resumen">
    <h2 class="revelar">Asesoramiento integral</h2>
    <div class="revelar">
      <p class="texto-grande">Se gestionan todas las obligaciones formales (contabilidad, declaraciones tributarias, nóminas, seguros sociales, etc.) que las diferentes administraciones requieren a las empresas en el desarrollo de su actividad.</p>
      <ul class="pastillas" aria-label="Áreas">
        ${AREAS.map((a) => `<li>${a}</li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</section>

<section class="seccion seccion--ajustada">
  <div class="contenedor">
    <div class="bloques">
      <article class="bloque revelar">
        <h2>Profesionalidad y Formación</h2>
        <p>La profesionalidad y la formación continua hacen de nosotros un equipo que concibe el asesoramiento integral de sus clientes no sólo como una finalidad social sino como un reto.</p>
      </article>
      <article class="bloque revelar">
        <h2>Políticas de renovación</h2>
        <p>Para nosotros el día a día es muy importante, pero tanto o más es el futuro. Por ello llevamos a cabo políticas de renovación, enfocadas hacia las nuevas tecnologías y la innovación en nuestros productos, servicios e instalaciones. Todo ello para prestar un servicio de mayor calidad y garantías a nuestros clientes.</p>
      </article>
    </div>
  </div>
</section>`;
}

// PENDIENTE: la página original solo contenía texto de relleno («Lorem ipsum»).
// Sustituir el cuerpo por el contenido definitivo del bufete.
function bufete() {
  const s = servicio('bufete');
  return `${portada({
    titulo: s.nombre,
    entrada: s.resumen,
    centrada: true,
    accion: accionContacto(),
  })}

<section class="seccion seccion--ajustada">
  <div class="contenedor resumen">
    <h2 class="revelar">Asesoramiento jurídico</h2>
    <div class="revelar">
      <p class="texto-grande">Si usted tiene una empresa le asesoramos en temas jurídicos, laborales, fiscales, contables y ofrecemos todos los servicios referidos a estas materias.</p>
      <p>Si su negocio necesita asesores especializados, no dude en contactar con nosotros o acudir a nuestra oficina.</p>
    </div>
  </div>
</section>`;
}

function contacto() {
  const d = sitio.direccion;
  return `${portada({ etiqueta: 'Contacto', titulo: 'Contacto' })}

<section class="seccion seccion--ajustada">
  <div class="contenedor">
    <h2 class="visualmente-oculto">Datos de contacto</h2>
    <ul class="datos">
      <li class="dato revelar">
        <h3>Dirección</h3>
        <p>${d.calle}<br>${d.ciudad} (${d.pais})<br>C.P. ${d.cp}</p>
      </li>
      <li class="dato revelar">
        <h3>Teléfono</h3>
        <p>Tlf. <a href="${sitio.telefono.enlace}">${sitio.telefono.texto}</a><br>Fax. ${sitio.fax}</p>
      </li>
      <li class="dato revelar">
        <h3>Email</h3>
        <p><a href="mailto:${sitio.email}">${sitio.email}</a></p>
      </li>
    </ul>
  </div>
</section>

<section class="seccion seccion--ajustada">
  <div class="contenedor contacto">
    <div class="revelar">
      <h2>Escríbanos</h2>
      <p>Si su negocio necesita asesores especializados, no dude en contactar con nosotros o acudir a nuestra oficina.</p>
    </div>

    <form class="formulario revelar" action="mailto:${sitio.email}" method="post" enctype="text/plain" data-formulario data-destino="${sitio.email}">
      <div class="formulario__rejilla">
        <div class="campo">
          <label for="campo-nombre">Nombre</label>
          <input id="campo-nombre" name="nombre" type="text" autocomplete="name">
        </div>
        <div class="campo">
          <label for="campo-email">Email <span aria-hidden="true">*</span></label>
          <input id="campo-email" name="email" type="email" autocomplete="email" required>
        </div>
        <div class="campo campo--ancho">
          <label for="campo-asunto">Asunto</label>
          <input id="campo-asunto" name="asunto" type="text">
        </div>
        <div class="campo campo--ancho">
          <label for="campo-mensaje">Mensaje</label>
          <textarea id="campo-mensaje" name="mensaje" rows="5"></textarea>
        </div>
      </div>
      <label class="aceptacion">
        <input type="checkbox" name="acepto" required>
        <span>Acepto las condiciones <span aria-hidden="true">*</span></span>
      </label>
      <details class="proteccion">
        <summary>Información básica sobre protección de datos</summary>
        <table>
          <tbody>
            <tr><th scope="row">Responsable</th><td>VILLA EMPRESA</td></tr>
            <tr><th scope="row">Finalidad</th><td>Mantener el contacto contigo u otras acciones obligatorias.</td></tr>
            <tr><th scope="row">Legitimación</th><td>Consentimiento del interesado.</td></tr>
            <tr><th scope="row">Destinatarios</th><td>No se cederán datos a terceros, salvo obligación legal</td></tr>
            <tr><th scope="row">Derechos</th><td>Acceder, rectificar y cancelar los datos, así como otros derechos.</td></tr>
            <tr><th scope="row">Información adicional</th><td>Puedes consultar la información adicional y detallada sobre protección de datos en nuestra página de <a href="/privacidad/">política de privacidad</a>.</td></tr>
          </tbody>
        </table>
      </details>
      <button class="boton" type="submit">${icono('esquina')}<span>Enviar</span></button>
      <p class="formulario__nota">Al pulsar «Enviar» se abrirá su programa de correo con el mensaje preparado para ${sitio.email}.</p>
      <p class="formulario__estado" role="status" aria-live="polite" data-formulario-estado></p>
    </form>
  </div>
</section>

<section class="seccion seccion--ajustada">
  <div class="contenedor">
    <div class="mapa revelar" data-mapa="${sitio.mapa}">
      <div class="mapa__texto">
        <p><strong>${d.calle}</strong>${d.ciudad}, ${d.cp}</p>
        <div class="botones">
          <button class="boton" type="button" data-mapa-boton>${icono('ubicacion')}<span>Ver mapa</span></button>
          <a class="boton boton--contorno" href="${sitio.comoLlegar}" target="_blank" rel="noopener">${icono('esquina')}<span>Cómo llegar</span></a>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

const legal = (titulo, html) => `${portada({ etiqueta: 'Información legal', titulo, centrada: true })}

<section class="seccion seccion--ajustada">
  <div class="contenedor">
    <div class="prosa">${html}</div>
  </div>
</section>`;

export const paginaNoEncontrada = () => `
<section class="error">
  <div class="contenedor">
    <strong aria-hidden="true">404</strong>
    <h1>Página no encontrada</h1>
    <p>La página que busca no existe o ha cambiado de dirección.</p>
    <div class="botones">
      ${boton('Inicio', '/')}
    </div>
  </div>
</section>`;

export function construirPaginas({ legales, seguros }) {
  const d = sitio.direccion;
  return [
    {
      ruta: '/',
      titulo: `${sitio.nombre} – Seguros, gestoría y abogados en ${d.ciudad}`,
      descripcion:
        'Villaempresa, grupo de empresas en Valladolid con más de 60 años a su servicio: correduría de seguros, gestoría y asesoría, y bufete de abogados.',
      cuerpo: inicio(seguros),
      cabeceraClara: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${sitio.url}/#web`,
            url: `${sitio.url}/`,
            name: sitio.nombre,
            inLanguage: 'es',
            publisher: { '@id': `${sitio.url}/#empresa` },
          },
          {
            '@type': 'ProfessionalService',
            '@id': `${sitio.url}/#empresa`,
            name: sitio.nombre,
            description: sitio.lema,
            url: `${sitio.url}/`,
            logo: `${sitio.url}/recursos/img/logo.svg`,
            image: `${sitio.url}/recursos/img/bienvenida-2048.jpg`,
            telephone: '+34983219383',
            faxNumber: '+34983219379',
            email: sitio.email,
            hasMap: sitio.comoLlegar,
            address: {
              '@type': 'PostalAddress',
              streetAddress: d.calle,
              addressLocality: d.ciudad,
              postalCode: d.cp,
              addressCountry: 'ES',
            },
          },
        ],
      },
    },
    {
      ruta: '/quienes-somos/',
      titulo: `Quiénes somos – ${sitio.nombre}`,
      descripcion:
        'Más de 60 años de experiencia nos avalan. Correduría de seguros y asesoramiento jurídico, laboral, fiscal y contable para particulares y empresas.',
      cuerpo: quienesSomos(seguros),
    },
    {
      ruta: '/servicios/',
      titulo: `Servicios: seguros, gestoría y abogados – ${sitio.nombre}`,
      descripcion: 'Nuestros servicios se diferencian en tres ramas: correduría de seguros, gestoría y asesoría, y bufete de abogados.',
      cuerpo: paginaServicios(),
    },
    {
      ruta: '/servicios/correduria-de-seguros/',
      titulo: `Correduría de Seguros en ${d.ciudad} – ${sitio.nombre}`,
      descripcion: `Correduría de seguros en ${d.ciudad}. ${servicio('correduria').resumen}`,
      cuerpo: correduria(seguros),
    },
    {
      ruta: '/servicios/gestoria-y-asesoria/',
      titulo: `Gestoría y Asesoría en ${d.ciudad} – ${sitio.nombre}`,
      descripcion: `Gestoría y asesoría en ${d.ciudad}: asesoramiento integral a las empresas en las áreas fiscal, contable, laboral, mercantil y jurídica.`,
      cuerpo: gestoria(),
    },
    {
      ruta: '/servicios/bufete-de-abogados/',
      titulo: `Bufete de Abogados en ${d.ciudad} – ${sitio.nombre}`,
      descripcion: `Bufete de abogados en ${d.ciudad}. ${servicio('bufete').resumen}`,
      cuerpo: bufete(),
    },
    {
      ruta: '/contacto/',
      titulo: `Contacto – ${sitio.nombre}`,
      descripcion: `Datos de contacto de ${sitio.nombre}: ${d.calle}, ${d.cp} ${d.ciudad}. Teléfono ${sitio.telefono.texto}. Email ${sitio.email}.`,
      cuerpo: contacto(),
    },
    ...legales.map((l) => ({
      ruta: l.ruta,
      titulo: `${l.titulo} – ${sitio.nombre}`,
      descripcion: `${l.titulo} de ${sitio.nombre}.`,
      cuerpo: legal(l.titulo, l.html),
    })),
  ];
}
