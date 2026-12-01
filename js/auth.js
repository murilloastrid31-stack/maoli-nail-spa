// Controlador de navegación móvil, autenticación y tarjeta de beneficios en Maoli Nail Spa
const STORAGE_KEY = 'maoli_clienta';

function obtenerClienta() {
    try {
        const data = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('lumina_clienta');
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

function guardarClienta(datos) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
    } catch {
        // Almacenamiento no disponible
    }
}

function eliminarClienta() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('lumina_clienta');
    } catch {
        // Silencioso
    }
}

function actualizarBotonNavegacion() {
    const btnAuth = document.getElementById('btn-auth');
    const textoAuth = document.getElementById('texto-auth');
    const badgeNav = document.getElementById('badge-sellos-nav');
    if (!btnAuth) return;

    const clienta = obtenerClienta();
    const destinoTexto = textoAuth || btnAuth;

    if (clienta && typeof clienta.nombre === 'string' && clienta.nombre.trim()) {
        const primerNombre = clienta.nombre.trim().split(/\s+/)[0];
        destinoTexto.textContent = `Hola, ${primerNombre}`;
        btnAuth.href = 'login.html';
        btnAuth.title = `Cuenta de ${clienta.nombre}`;

        if (badgeNav && window.MaoliFidelidad && clienta.telefono) {
            const tarjeta = window.MaoliFidelidad.buscarTarjetaPorClienta({ telefono: clienta.telefono });
            if (tarjeta) {
                const prog = window.MaoliFidelidad.calcularProgreso(tarjeta);
                badgeNav.textContent = prog.tieneDescuento30 ? 'GRATIS' : `${prog.progresoVisual}/8`;
            }
        }
    } else {
        destinoTexto.textContent = 'Mi tarjeta';
        btnAuth.href = 'login.html';
        btnAuth.removeAttribute('title');
        if (badgeNav) badgeNav.textContent = 'GRATIS';
    }
}

function inicializarAnunciosYBuscador() {
    const anuncioTexto = document.getElementById('anuncio-texto');
    const btnAnuncioAnt = document.getElementById('anuncio-ant');
    const btnAnuncioSig = document.getElementById('anuncio-sig');

    if (anuncioTexto) {
        const mensajes = [
            '8VO SERVICIO GRATIS · Active su tarjeta con su celular y acumule sellos',
            'NUEVO: CREA TU PROPIO DISEÑO EN NUESTRA MANO INTERACTIVA (Solo clientas registradas)',
            'ATENCIÓN EN SALÓN O A DOMICILIO EN YOPAL · Lunes a sábado, 9:00 a.m. a 7:00 p.m.',
            'RESERVA FÁCIL EN 3 PASOS O POR WHATSAPP · Línea directa 314 254 3018'
        ];
        let idx = 0;

        function mostrarAnuncio(nuevo) {
            idx = (nuevo + mensajes.length) % mensajes.length;
            anuncioTexto.textContent = mensajes[idx];
        }

        if (btnAnuncioAnt) btnAnuncioAnt.addEventListener('click', () => mostrarAnuncio(idx - 1));
        if (btnAnuncioSig) btnAnuncioSig.addEventListener('click', () => mostrarAnuncio(idx + 1));

        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduceMotion) {
            setInterval(() => mostrarAnuncio(idx + 1), 6000);
        }
    }

    // Buscador rápido en encabezado (escritorio y móvil)
    const catalogoBusqueda = [
        { titulo: 'Manicure Spa', detalle: '$45.000 · 45 min', url: 'reservar.html?servicio=Manicure+Spa', claves: 'manicure manos limpieza cuticulas tradicional' },
        { titulo: 'Pedicure Spa Profundo', detalle: '$55.000 · 60 min', url: 'reservar.html?servicio=Pedicure+Spa+Profundo', claves: 'pedicure pies sales talones descanso' },
        { titulo: 'Semipermanente Gel', detalle: '$60.000 · Más pedido', url: 'reservar.html?servicio=Esmaltado+Semipermanente', claves: 'semipermanente gel brillo 21 dias color' },
        { titulo: 'Extensiones Acrílicas', detalle: '$95.000 · 90 min', url: 'reservar.html?servicio=Extensiones+Acr%C3%ADlicas', claves: 'acrilicas largas almendra coffin esculpidas' },
        { titulo: 'Nail Art y Flores 3D', detalle: 'Desde $15.000', url: 'disenos.html', claves: 'nail art disenos flores 3d francesa catrina dorado' },
        { titulo: 'Baño de Parafina', detalle: '$25.000', url: 'reservar.html?servicio=Ba%C3%B1o+de+Parafina', claves: 'parafina hidratacion manos secas tibia' },
        { titulo: 'Crea tu diseño (Mano interactiva)', detalle: 'Exclusivo registradas', url: 'disenador.html', claves: 'disenador mano interactiva juego crear probar colores' },
        { titulo: 'Tienda de productos Maoli', detalle: 'Exclusivo registradas', url: 'tienda.html', claves: 'tienda productos mantequilla crema hidratante oleo base fortalecedora comprar' },
        { titulo: 'Guía de formas de uñas', detalle: 'Asesoría visual', url: 'guia-formas.html', claves: 'guia formas redondas cuadradas ovaladas almendradas dedos' },
        { titulo: 'Tarjeta 8vo servicio GRATIS', detalle: 'Acumule sellos', url: 'login.html', claves: 'tarjeta sellos puntos gratis beneficio cuenta' },
        { titulo: 'Pedir cita a domicilio', detalle: 'Yopal · 3 pasos', url: 'reservar.html', claves: 'domicilio casa cita agendar reservar turno' },
        { titulo: 'Cuidado y prevención', detalle: 'Salud de uñas', url: 'cuidado.html', claves: 'cuidado hongos salud consejos preguntas' }
    ];

    const btnBuscarMovil = document.getElementById('btn-buscar-movil');
    const cajaBuscarMovil = document.getElementById('buscador-movil-caja');

    if (btnBuscarMovil && cajaBuscarMovil) {
        btnBuscarMovil.addEventListener('click', () => {
            const abierto = cajaBuscarMovil.classList.toggle('abierto');
            btnBuscarMovil.setAttribute('aria-expanded', abierto ? 'true' : 'false');
            if (abierto) {
                const inp = cajaBuscarMovil.querySelector('input');
                if (inp) inp.focus();
            }
        });
    }

    document.querySelectorAll('.buscador-header').forEach((wrap) => {
        const input = wrap.querySelector('.buscador-input');
        const lista = wrap.querySelector('.resultados-busqueda');
        if (!input || !lista) return;

        function renderBusqueda(termino) {
            const limpio = termino.trim().toLowerCase();
            lista.replaceChildren();
            if (!limpio) {
                lista.hidden = true;
                return;
            }
            const coincidencias = catalogoBusqueda.filter((item) =>
                item.titulo.toLowerCase().includes(limpio) || item.claves.includes(limpio)
            ).slice(0, 6);

            if (!coincidencias.length) {
                const enlaceWa = document.createElement('a');
                enlaceWa.href = 'reservar.html';
                const sp = document.createElement('span');
                sp.textContent = 'Agendar servicio personalizado';
                const sm = document.createElement('small');
                sm.textContent = 'Ir a reserva';
                enlaceWa.append(sp, sm);
                lista.appendChild(enlaceWa);
            } else {
                coincidencias.forEach((item) => {
                    const a = document.createElement('a');
                    a.href = item.url;
                    const sp = document.createElement('span');
                    sp.textContent = item.titulo;
                    const sm = document.createElement('small');
                    sm.textContent = item.detalle;
                    a.append(sp, sm);
                    lista.appendChild(a);
                });
            }
            lista.hidden = false;
        }

        input.addEventListener('input', () => renderBusqueda(input.value));
        input.addEventListener('focus', () => {
            if (input.value.trim()) renderBusqueda(input.value);
        });
        document.addEventListener('click', (e) => {
            if (!wrap.contains(e.target)) lista.hidden = true;
        });
    });
}

function inicializarMenuMovil() {
    const btnMenu = document.getElementById('btn-menu-movil');
    const panelMenu = document.getElementById('menu-movil-panel');
    if (!btnMenu || !panelMenu) return;

    btnMenu.addEventListener('click', () => {
        const abierto = panelMenu.classList.toggle('abierto');
        btnMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });

    panelMenu.querySelectorAll('a').forEach((enlace) => {
        enlace.addEventListener('click', () => {
            panelMenu.classList.remove('abierto');
            btnMenu.setAttribute('aria-expanded', 'false');
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    actualizarBotonNavegacion();
    inicializarMenuMovil();
    inicializarAnunciosYBuscador();

    const cajaAuth = document.getElementById('caja-auth') || document.querySelector('.caja-auth');
    if (!cajaAuth) return;

    const tabLogin = document.getElementById('tab-login');
    const tabRegistro = document.getElementById('tab-registro');
    const formLogin = document.getElementById('form-login');
    const formRegistro = document.getElementById('form-registro');
    const perfilGuardado = document.getElementById('perfil-guardado');
    const alerta = document.getElementById('alerta-auth');

    const perfilNombre = document.getElementById('perfil-nombre');
    const perfilTelefono = document.getElementById('perfil-telefono');
    const perfilEmail = document.getElementById('perfil-email');
    const perfilServicio = document.getElementById('perfil-servicio');
    const perfilInicial = document.getElementById('perfil-inicial');
    const btnLogout = document.getElementById('btn-logout');

    const sellosGrid = document.getElementById('sellos-grid');
    const badgeProgreso = document.getElementById('badge-progreso');
    const avisoDescuento = document.getElementById('aviso-descuento');
    const tablaServiciosBody = document.getElementById('tabla-servicios-body');

    function mostrarAlerta(mensaje, esError = false) {
        if (!alerta) return;
        alerta.textContent = mensaje;
        alerta.className = `alerta-auth ${esError ? 'error' : 'exito'}`;
        alerta.hidden = false;
    }

    function ocultarAlerta() {
        if (alerta) alerta.hidden = true;
    }

    function renderizarTarjetaFidelidad(clienta) {
        if (!window.MaoliFidelidad || !sellosGrid || !tablaServiciosBody) return;

        const tarjeta = window.MaoliFidelidad.obtenerOCrearTarjeta({
            nombre: clienta.nombre,
            telefono: clienta.telefono,
            email: clienta.email || '',
            servicioFavorito: clienta.servicio || ''
        });

        const prog = window.MaoliFidelidad.calcularProgreso(tarjeta);

        if (badgeProgreso) {
            badgeProgreso.textContent = `${prog.progresoVisual} de 8 servicios`;
            badgeProgreso.classList.toggle('listo', prog.tieneDescuento30);
        }

        if (avisoDescuento) {
            avisoDescuento.textContent = prog.mensajeEstado;
        }

        // Construir los 8 sellos de la tarjeta
        sellosGrid.replaceChildren();
        for (let i = 1; i <= 8; i++) {
            const sello = document.createElement('div');
            const esOctavo = i === 8;
            const completo = i <= prog.progresoVisual;

            sello.className = 'sello-item';
            if (esOctavo) {
                sello.classList.add('premio');
                if (prog.tieneDescuento30) sello.classList.add('activo');
            } else if (completo) {
                sello.classList.add('completo');
            }

            const numSpan = document.createElement('span');
            numSpan.className = 'sello-num';
            numSpan.textContent = esOctavo ? 'GRATIS' : String(i);
            if (esOctavo) numSpan.style.fontSize = '0.92rem';

            const txtSpan = document.createElement('span');
            txtSpan.textContent = esOctavo ? '8va cita' : (completo ? 'Listo' : 'Sello');

            sello.append(numSpan, txtSpan);
            sellosGrid.appendChild(sello);
        }

        // Construir tabla de servicios tomados sin innerHTML
        tablaServiciosBody.replaceChildren();
        const serviciosOrdenados = [...(tarjeta.servicios || [])].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

        if (!serviciosOrdenados.length) {
            const filaVacia = document.createElement('tr');
            const celda = document.createElement('td');
            celda.colSpan = 3;
            celda.textContent = 'Aún no tiene servicios anotados. Cuando agende o visite el salón aparecerán aquí.';
            filaVacia.appendChild(celda);
            tablaServiciosBody.appendChild(filaVacia);
            return;
        }

        serviciosOrdenados.forEach((srv) => {
            const fila = document.createElement('tr');

            const tdNombre = document.createElement('td');
            const strongNombre = document.createElement('strong');
            strongNombre.textContent = srv.nombre || 'Servicio de spa';
            tdNombre.appendChild(strongNombre);
            if (srv.nota) {
                const br = document.createElement('br');
                const smallNota = document.createElement('small');
                smallNota.style.color = 'var(--gris)';
                smallNota.textContent = srv.nota;
                tdNombre.append(br, smallNota);
            }

            const tdFecha = document.createElement('td');
            tdFecha.textContent = srv.fecha || 'Sin fecha';

            const tdEstado = document.createElement('td');
            const pill = document.createElement('span');
            const confirmado = srv.estado === 'confirmado';
            pill.className = `estado-pill ${confirmado ? 'confirmado' : 'pendiente'}`;
            pill.textContent = confirmado ? 'Confirmado' : 'Por confirmar';
            tdEstado.appendChild(pill);

            fila.append(tdNombre, tdFecha, tdEstado);
            tablaServiciosBody.appendChild(fila);
        });
    }

    function mostrarVistaPerfil(clienta) {
        if (formLogin) formLogin.hidden = true;
        if (formRegistro) formRegistro.hidden = true;
        const pestanas = document.querySelector('.pestanas-auth');
        if (pestanas) pestanas.hidden = true;

        cajaAuth.classList.add('modo-perfil');

        if (perfilGuardado) {
            perfilGuardado.hidden = false;
            perfilNombre.textContent = clienta.nombre || '';
            perfilTelefono.textContent = clienta.telefono || 'Sin registrar';
            perfilEmail.textContent = clienta.email || 'No registrado';
            perfilServicio.textContent = clienta.servicio || 'Sin preferencia';
            const primera = (clienta.nombre && clienta.nombre.trim()[0]) ? clienta.nombre.trim()[0].toUpperCase() : 'M';
            perfilInicial.textContent = primera;
            renderizarTarjetaFidelidad(clienta);
        }
    }

    function mostrarVistaFormularios() {
        cajaAuth.classList.remove('modo-perfil');
        if (perfilGuardado) perfilGuardado.hidden = true;
        const pestanas = document.querySelector('.pestanas-auth');
        if (pestanas) pestanas.hidden = false;
        activarTab('login');
    }

    function activarTab(tipo) {
        ocultarAlerta();
        if (!tabLogin || !tabRegistro || !formLogin || !formRegistro) return;
        if (tipo === 'login') {
            tabLogin.classList.add('activa');
            tabRegistro.classList.remove('activa');
            formLogin.hidden = false;
            formRegistro.hidden = true;
        } else {
            tabRegistro.classList.add('activa');
            tabLogin.classList.remove('activa');
            formRegistro.hidden = false;
            formLogin.hidden = true;
        }
    }

    if (tabLogin && tabRegistro) {
        tabLogin.addEventListener('click', () => activarTab('login'));
        tabRegistro.addEventListener('click', () => activarTab('registro'));
    }

    const clientaActual = obtenerClienta();
    if (clientaActual && clientaActual.nombre) {
        mostrarVistaPerfil(clientaActual);
    }

    if (formRegistro) {
        formRegistro.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('reg-nombre').value.trim();
            const telefono = document.getElementById('reg-telefono').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const servicio = document.getElementById('reg-servicio').value;

            if (!nombre || !telefono) {
                mostrarAlerta('Escriba su nombre y su número de WhatsApp para continuar.', true);
                return;
            }

            const nuevaClienta = { nombre, telefono, email, servicio };
            guardarClienta(nuevaClienta);
            if (window.MaoliFidelidad) {
                window.MaoliFidelidad.obtenerOCrearTarjeta({
                    nombre,
                    telefono,
                    email,
                    servicioFavorito: servicio
                });
            }
            actualizarBotonNavegacion();
            mostrarAlerta(`Listo, ${nombre}. Sus datos quedaron guardados.`);
            setTimeout(() => {
                mostrarVistaPerfil(nuevaClienta);
            }, 400);
        });
    }

    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            const telefono = document.getElementById('login-telefono').value.trim();
            const nombre = document.getElementById('login-nombre').value.trim();

            if (!telefono) {
                mostrarAlerta('Escriba su número de teléfono para buscar su tarjeta.', true);
                return;
            }

            // Buscar primero si ya existe tarjeta registrada para ese teléfono
            const tarjetaExistente = window.MaoliFidelidad
                ? window.MaoliFidelidad.buscarTarjetaPorClienta({ telefono, nombre })
                : null;

            const guardada = obtenerClienta();

            if (tarjetaExistente) {
                const perfil = {
                    nombre: tarjetaExistente.nombre,
                    telefono: tarjetaExistente.telefono,
                    email: tarjetaExistente.email || '',
                    servicio: tarjetaExistente.servicioFavorito || ''
                };
                guardarClienta(perfil);
                actualizarBotonNavegacion();
                mostrarAlerta(`Hola de nuevo, ${perfil.nombre}. Cargamos su tarjeta.`);
                setTimeout(() => {
                    mostrarVistaPerfil(perfil);
                }, 400);
            } else if (guardada && guardada.telefono === telefono) {
                mostrarAlerta(`Hola de nuevo, ${guardada.nombre}. Sesión abierta.`);
                setTimeout(() => {
                    mostrarVistaPerfil(guardada);
                }, 400);
            } else if (nombre && telefono) {
                const nueva = {
                    nombre,
                    telefono,
                    email: '',
                    servicio: ''
                };
                guardarClienta(nueva);
                if (window.MaoliFidelidad) {
                    window.MaoliFidelidad.obtenerOCrearTarjeta(nueva);
                }
                actualizarBotonNavegacion();
                mostrarAlerta('Creamos su tarjeta de beneficios en este dispositivo.');
                setTimeout(() => {
                    mostrarVistaPerfil(nueva);
                }, 400);
            } else {
                const bloqueNombre = document.getElementById('bloque-login-nombre');
                const inputNombreLogin = document.getElementById('login-nombre');
                if (bloqueNombre && bloqueNombre.hidden) {
                    bloqueNombre.hidden = false;
                    if (inputNombreLogin) inputNombreLogin.focus();
                    mostrarAlerta('No encontramos ese número todavía. Escriba su nombre aquí para crear su tarjeta ahora.', true);
                } else {
                    mostrarAlerta('Escriba su nombre completo y su celular para crear su tarjeta.', true);
                }
            }
        });
    }

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            eliminarClienta();
            actualizarBotonNavegacion();
            mostrarVistaFormularios();
            mostrarAlerta('Sesión cerrada.');
        });
    }
});