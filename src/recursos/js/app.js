(() => {
  const raiz = document.documentElement;

  // Fondo de la cabecera al desplazarse
  const cabecera = document.querySelector('[data-cabecera]');
  if (cabecera) {
    const actualizar = () => cabecera.classList.toggle('con-fondo', window.scrollY > 24);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
  }

  // Menú móvil
  const botonMenu = document.querySelector('[data-menu-boton]');
  const cerrarMenu = () => {
    raiz.classList.remove('menu-abierto');
    botonMenu?.setAttribute('aria-expanded', 'false');
  };
  botonMenu?.addEventListener('click', () => {
    const abierto = raiz.classList.toggle('menu-abierto');
    botonMenu.setAttribute('aria-expanded', String(abierto));
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => e.matches && cerrarMenu());

  // Submenú de servicios
  const submenus = [...document.querySelectorAll('[data-submenu]')];
  const cerrarSubmenus = (excepto) =>
    submenus.forEach((li) => {
      if (li === excepto) return;
      li.classList.remove('abierto');
      li.querySelector('button')?.setAttribute('aria-expanded', 'false');
    });
  submenus.forEach((li) => {
    const boton = li.querySelector('button');
    boton?.addEventListener('click', () => {
      const abierto = li.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', String(abierto));
      cerrarSubmenus(li);
    });
    li.addEventListener('focusout', (e) => {
      if (li.contains(e.relatedTarget)) return;
      li.classList.remove('abierto');
      boton?.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-submenu]')) cerrarSubmenus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const conFoco = document.activeElement?.closest('[data-submenu].abierto');
    cerrarSubmenus();
    conFoco?.querySelector('button')?.focus();
    if (raiz.classList.contains('menu-abierto')) {
      cerrarMenu();
      botonMenu?.focus();
    }
  });

  // Aparición de bloques al entrar en pantalla
  const revelables = [...document.querySelectorAll('.revelar')];
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        let orden = 0;
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.style.setProperty('--retardo', `${Math.min(orden++, 5) * 90}ms`);
          entrada.target.classList.add('visible');
          observador.unobserve(entrada.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    revelables.forEach((el) => observador.observe(el));
  } else {
    revelables.forEach((el) => el.classList.add('visible'));
  }

  // Formulario de contacto: prepara el mensaje en el programa de correo del visitante
  const formulario = document.querySelector('[data-formulario]');
  formulario?.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = new FormData(formulario);
    const valor = (campo) => String(datos.get(campo) || '').trim();
    const asunto = valor('asunto') || 'Consulta desde la web';
    const cuerpo = [`Nombre: ${valor('nombre')}`, `Email: ${valor('email')}`, '', valor('mensaje')].join('\n');
    const destino = formulario.dataset.destino;
    const enlace = document.createElement('a');
    enlace.href = `mailto:${destino}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    enlace.hidden = true;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    const estado = formulario.querySelector('[data-formulario-estado]');
    if (estado) {
      estado.textContent = `Hemos preparado su mensaje en su programa de correo. Si no se ha abierto, escríbanos directamente a ${destino}.`;
    }
  });

  // Mapa: se carga solo cuando el visitante lo pide
  document.querySelectorAll('[data-mapa]').forEach((mapa) => {
    mapa.querySelector('[data-mapa-boton]')?.addEventListener('click', () => {
      const marco = document.createElement('iframe');
      marco.src = mapa.dataset.mapa;
      marco.title = 'Mapa de situación de la oficina';
      marco.loading = 'lazy';
      marco.referrerPolicy = 'no-referrer-when-downgrade';
      mapa.append(marco);
    });
  });
})();
