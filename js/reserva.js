// Controlador guiado en 3 pasos para reservas (preselección, horario, modalidad y WhatsApp)
document.addEventListener('DOMContentLoaded', () => {
    const inputFecha = document.getElementById('fecha');
    const inputNombre = document.getElementById('nombre');
    const inputTelefono = document.getElementById('telefono-reserva');
    const selectServicio = document.getElementById('servicio');
    const radiosModalidad = document.querySelectorAll('input[name="modalidad"]');
    const bloqueDomicilio = document.getElementById('bloque-domicilio');
    const inputDireccion = document.getElementById('direccion');
    const selectTipoDiseno = document.getElementById('tipo-diseno');
    const inputDetalleDiseno = document.getElementById('detalle-diseno');
    const inputFotoDiseno = document.getElementById('foto-diseno');
    const previewDiseno = document.getElementById('preview-diseno');
    const imgPreview = document.getElementById('img-preview');
    const nombreArchivo = document.getElementById('nombre-archivo');
    const btnQuitarFoto = document.getElementById('quitar-foto');
    const formulario = document.getElementById('formulario');
    const mensaje = document.getElementById('mensaje');
    const errorForm = document.getElementById('error-form');
    const resumenCita = document.getElementById('resumen-cita');

    const pasosBloques = {
        1: document.getElementById('paso-1'),
        2: document.getElementById('paso-2'),
        3: document.getElementById('paso-3')
    };
    const pasosPills = document.querySelectorAll('.paso-pill');
    const btnPaso1Sig = document.getElementById('btn-paso-1-sig');
    const btnPaso2Ant = document.getElementById('btn-paso-2-ant');
    const btnPaso2Sig = document.getElementById('btn-paso-2-sig');
    const btnPaso3Ant = document.getElementById('btn-paso-3-ant');

    const telefonoWhatsApp = '573142543018';
    const TIPOS_IMAGEN_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const TAMANO_MAX_BYTES = 5 * 1024 * 1024;
    let pasoActual = 1;

    if (inputFecha) {
        const hoy = new Date().toISOString().split('T')[0];
        inputFecha.min = hoy;
    }

    function mostrarError(texto) {
        if (!errorForm) return;
        errorForm.textContent = texto;
        errorForm.hidden = false;
    }

    function limpiarError() {
        if (!errorForm) return;
        errorForm.textContent = '';
        errorForm.hidden = true;
    }

    function obtenerModalidad() {
        const sel = document.querySelector('input[name="modalidad"]:checked');
        return sel ? sel.value : 'En el salón';
    }

    function obtenerHorario() {
        const sel = document.querySelector('input[name="horario"]:checked');
        return sel ? sel.value : 'Mañana (9 a.m. - 12 m.)';
    }

    function actualizarResumen() {
        if (!resumenCita) return;
        resumenCita.replaceChildren();

        const srv = (selectServicio && selectServicio.value) ? selectServicio.value : 'Sin elegir';
        const dis = (selectTipoDiseno && selectTipoDiseno.value) ? selectTipoDiseno.value : '';
        const fecha = (inputFecha && inputFecha.value) ? inputFecha.value : 'Sin fecha';
        const mod = obtenerModalidad();
        const hora = obtenerHorario();

        const titulo = document.createElement('strong');
        titulo.textContent = `Resumen de su cita: ${srv}`;
        const detalle1 = document.createElement('span');
        detalle1.textContent = `Estilo: ${dis}`;
        const detalle2 = document.createElement('span');
        detalle2.textContent = `Fecha y horario: ${fecha} · ${hora}`;
        const detalle3 = document.createElement('span');
        detalle3.textContent = `Lugar: ${mod}`;

        resumenCita.append(titulo, detalle1, detalle2, detalle3);
    }

    function irAPaso(numPaso) {
        limpiarError();
        pasoActual = numPaso;
        [1, 2, 3].forEach((n) => {
            if (pasosBloques[n]) pasosBloques[n].hidden = n !== numPaso;
        });
        pasosPills.forEach((pill) => {
            const n = Number(pill.dataset.irPaso);
            pill.classList.toggle('activo', n === numPaso);
            pill.classList.toggle('completado', n < numPaso);
        });
        if (numPaso === 3) actualizarResumen();
    }

    function validarPaso(numPaso) {
        if (numPaso === 1) {
            if (!selectServicio || !selectServicio.value) {
                mostrarError('Primero elija el servicio que desea realizarse.');
                if (selectServicio) selectServicio.focus();
                return false;
            }
        }
        if (numPaso === 2) {
            const mod = obtenerModalidad();
            if (mod === 'Servicio a domicilio' && (!inputDireccion || !inputDireccion.value.trim())) {
                mostrarError('Escriba su dirección y barrio para ir hasta su casa.');
                if (inputDireccion) inputDireccion.focus();
                return false;
            }
            if (!inputFecha || !inputFecha.value) {
                mostrarError('Escoja el día en que prefiere su cita.');
                if (inputFecha) inputFecha.focus();
                return false;
            }
        }
        return true;
    }

    if (btnPaso1Sig) {
        btnPaso1Sig.addEventListener('click', () => {
            if (validarPaso(1)) irAPaso(2);
        });
    }
    if (btnPaso2Ant) {
        btnPaso2Ant.addEventListener('click', () => irAPaso(1));
    }
    if (btnPaso2Sig) {
        btnPaso2Sig.addEventListener('click', () => {
            if (validarPaso(2)) irAPaso(3);
        });
    }
    if (btnPaso3Ant) {
        btnPaso3Ant.addEventListener('click', () => irAPaso(2));
    }

    pasosPills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const destino = Number(pill.dataset.irPaso);
            if (destino < pasoActual) {
                irAPaso(destino);
                return;
            }
            if (destino === 2 && validarPaso(1)) {
                irAPaso(2);
            } else if (destino === 3 && validarPaso(1) && validarPaso(2)) {
                irAPaso(3);
            }
        });
    });

    function actualizarModalidad() {
        const esDomicilio = obtenerModalidad() === 'Servicio a domicilio';
        if (bloqueDomicilio && inputDireccion) {
            bloqueDomicilio.hidden = !esDomicilio;
            inputDireccion.required = esDomicilio;
        }
    }

    radiosModalidad.forEach((radio) => {
        radio.addEventListener('change', actualizarModalidad);
    });

    let blobImagenPortapapeles = null;
    let archivoImagenActual = null;
    let nombreArchivoActual = '';
    let urlImagenPublica = '';
    let promesaSubidaImagen = null;

    function limpiarEstadoFoto() {
        if (inputFotoDiseno) inputFotoDiseno.value = '';
        archivoImagenActual = null;
        blobImagenPortapapeles = null;
        nombreArchivoActual = '';
        urlImagenPublica = '';
        promesaSubidaImagen = null;
        if (previewDiseno) previewDiseno.hidden = true;
        if (imgPreview) imgPreview.src = '';
    }

    async function subirImagenTemporal(archivo) {
        try {
            const formData = new FormData();
            formData.append('file', archivo);
            const respuesta = await fetch('https://tmpfiles.org/api/v1/upload', {
                method: 'POST',
                body: formData
            });
            if (!respuesta.ok) return '';
            const datos = await respuesta.json();
            if (datos && datos.status === 'success' && datos.data && typeof datos.data.url === 'string') {
                const urlSegura = datos.data.url
                    .replace(/^http:\/\//i, 'https://')
                    .replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
                return urlSegura.startsWith('https://') ? urlSegura : '';
            }
            return '';
        } catch {
            return '';
        }
    }

    function convertirImagenAPngBlob(archivo) {
        return new Promise((resolve) => {
            const img = new Image();
            const urlTemporal = URL.createObjectURL(archivo);
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth || img.width;
                canvas.height = img.naturalHeight || img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                URL.revokeObjectURL(urlTemporal);
                canvas.toBlob((blob) => resolve(blob), 'image/png');
            };
            img.onerror = () => {
                URL.revokeObjectURL(urlTemporal);
                resolve(null);
            };
            img.src = urlTemporal;
        });
    }

    async function copiarImagenAlPortapapeles(blob) {
        if (!blob || !navigator.clipboard || !window.ClipboardItem) {
            return false;
        }
        try {
            await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
            ]);
            return true;
        } catch {
            return false;
        }
    }

    if (inputFotoDiseno && previewDiseno && imgPreview && nombreArchivo) {
        inputFotoDiseno.addEventListener('change', async () => {
            limpiarError();
            const archivo = inputFotoDiseno.files && inputFotoDiseno.files[0];
            if (!archivo) {
                limpiarEstadoFoto();
                return;
            }

            if (!TIPOS_IMAGEN_PERMITIDOS.has(archivo.type)) {
                limpiarEstadoFoto();
                mostrarError('Use una imagen en formato JPG, PNG o WebP.');
                return;
            }

            if (archivo.size > TAMANO_MAX_BYTES) {
                limpiarEstadoFoto();
                mostrarError('La foto pesa más de 5 MB. Elija una imagen más liviana.');
                return;
            }

            archivoImagenActual = archivo;
            nombreArchivoActual = archivo.name;
            urlImagenPublica = '';

            const lector = new FileReader();
            lector.onload = (e) => {
                if (typeof e.target.result === 'string') {
                    imgPreview.src = e.target.result;
                    nombreArchivo.textContent = `Preparando imagen (${archivo.name})...`;
                    previewDiseno.hidden = false;
                }
            };
            lector.readAsDataURL(archivo);

            promesaSubidaImagen = subirImagenTemporal(archivo).then((url) => {
                urlImagenPublica = url;
                return url;
            });

            blobImagenPortapapeles = await convertirImagenAPngBlob(archivo);
            await copiarImagenAlPortapapeles(blobImagenPortapapeles);

            const urlLista = await promesaSubidaImagen;
            if (nombreArchivo) {
                nombreArchivo.textContent = urlLista
                    ? `${archivo.name} — Enlace listo para WhatsApp`
                    : `${archivo.name} — Lista para enviar en el chat`;
            }
        });
    }

    if (btnQuitarFoto) {
        btnQuitarFoto.addEventListener('click', () => {
            limpiarError();
            limpiarEstadoFoto();
        });
    }

    // Preseleccionar servicio o estilo cuando llega desde Servicios, Diseños o Guía
    function seleccionarPorTexto(selectEl, textoBuscado) {
        if (!selectEl || !textoBuscado) return false;
        const limpio = textoBuscado.trim().toLowerCase();
        for (let i = 0; i < selectEl.options.length; i++) {
            const val = (selectEl.options[i].value || '').toLowerCase();
            if (val && (val === limpio || val.includes(limpio) || limpio.includes(val))) {
                selectEl.selectedIndex = i;
                return true;
            }
        }
        return false;
    }

    let preseleccionUrl = false;
    try {
        const params = new URLSearchParams(window.location.search);
        const paramServicio = params.get('servicio');
        const paramEstilo = params.get('estilo');
        const paramDisenoNota = params.get('diseno');

        if (paramServicio && seleccionarPorTexto(selectServicio, paramServicio)) {
            preseleccionUrl = true;
        }
        if (paramEstilo) {
            seleccionarPorTexto(selectTipoDiseno, paramEstilo);
        }
        if (paramDisenoNota && inputDetalleDiseno && !inputDetalleDiseno.value) {
            inputDetalleDiseno.value = `Me gustó el diseño: ${paramDisenoNota}`;
        }

        // Si viene desde el estudio de mano interactiva, mostrar vista previa del diseño creado
        const disenoInteractivo = localStorage.getItem('maoli_diseno_creado');
        if (disenoInteractivo && paramDisenoNota && imgPreview && previewDiseno && nombreArchivo) {
            const creado = JSON.parse(disenoInteractivo);
            if (creado && typeof creado.imagen === 'string' && creado.imagen.startsWith('data:image/')) {
                imgPreview.src = creado.imagen;
                nombreArchivo.textContent = 'Diseño creado en la mano interactiva';
                previewDiseno.hidden = false;
            }
            localStorage.removeItem('maoli_diseno_creado');
        }
    } catch {
        // Ignorar si URLSearchParams falla
    }

    // Auto-completar datos de sesión usando creación segura de nodos DOM (sin XSS)
    try {
        const datosClienta = localStorage.getItem('maoli_clienta') || localStorage.getItem('lumina_clienta');
        if (datosClienta) {
            const clienta = JSON.parse(datosClienta);
            if (clienta && typeof clienta.nombre === 'string' && inputNombre) {
                inputNombre.value = clienta.nombre;
            }
            if (clienta && typeof clienta.telefono === 'string' && inputTelefono) {
                inputTelefono.value = clienta.telefono;
            }
            if (!preseleccionUrl && clienta && typeof clienta.servicio === 'string') {
                seleccionarPorTexto(selectServicio, clienta.servicio);
            }

            const contenedorForm = document.querySelector('.caja-formulario');
            if (contenedorForm && clienta && clienta.nombre) {
                const aviso = document.createElement('div');
                aviso.className = 'aviso-sesion';

                const textoSpan = document.createElement('span');
                textoSpan.append('Hola de nuevo, ');
                const strongNombre = document.createElement('strong');
                strongNombre.textContent = clienta.nombre;
                textoSpan.append(strongNombre, '. Ya cargamos sus datos personales.');

                const enlacePerfil = document.createElement('a');
                enlacePerfil.href = 'login.html';
                enlacePerfil.textContent = 'Ver mi tarjeta';

                aviso.append(textoSpan, enlacePerfil);
                contenedorForm.insertBefore(aviso, formulario);
            }
        }
    } catch {
        // Silencioso si localStorage no está disponible
    }

    if (formulario && mensaje) {
        formulario.addEventListener('submit', async (e) => {
            e.preventDefault();
            limpiarError();

            if (!validarPaso(1)) {
                irAPaso(1);
                return;
            }
            if (!validarPaso(2)) {
                irAPaso(2);
                return;
            }

            const nombre = inputNombre ? inputNombre.value.trim() : '';
            const telefonoCliente = inputTelefono ? inputTelefono.value.trim() : '';
            const servicio = selectServicio ? selectServicio.value : '';
            const fecha = inputFecha ? inputFecha.value : '';
            const horario = obtenerHorario();
            const modalidad = obtenerModalidad();
            const direccion = inputDireccion ? inputDireccion.value.trim() : '';
            const tipoDiseno = selectTipoDiseno ? selectTipoDiseno.value : '';
            const detalleDiseno = inputDetalleDiseno ? inputDetalleDiseno.value.trim() : '';

            if (!nombre || !telefonoCliente) {
                irAPaso(3);
                mostrarError('Escriba su nombre completo y su celular de WhatsApp para confirmar.');
                if (!nombre && inputNombre) inputNombre.focus();
                else if (inputTelefono) inputTelefono.focus();
                return;
            }

            const tieneFoto = Boolean(archivoImagenActual);
            const blobParaEnviar = blobImagenPortapapeles;
            const archivoParaCompartir = archivoImagenActual;
            const srcPreviewGuardado = imgPreview ? imgPreview.src : '';

            try {
                const guardada = localStorage.getItem('maoli_clienta') || localStorage.getItem('lumina_clienta');
                if (!guardada && nombre) {
                    localStorage.setItem('maoli_clienta', JSON.stringify({
                        nombre,
                        telefono: telefonoCliente,
                        servicio
                    }));
                }
            } catch {
                // Silencioso
            }

            // Registrar la cita por confirmar en la tarjeta de fidelidad de la clienta
            if (window.MaoliFidelidad) {
                window.MaoliFidelidad.registrarServicio({
                    telefono: telefonoCliente,
                    nombre,
                    servicio,
                    fecha,
                    estado: 'pendiente',
                    nota: `${modalidad} · ${horario} · ${tipoDiseno}`
                });
            }

            if (tieneFoto && blobParaEnviar) {
                await copiarImagenAlPortapapeles(blobParaEnviar);
            }

            let urlFinalImagen = urlImagenPublica;
            if (tieneFoto && !urlFinalImagen && promesaSubidaImagen) {
                try {
                    urlFinalImagen = await Promise.race([
                        promesaSubidaImagen,
                        new Promise((resolve) => setTimeout(() => resolve(''), 3500))
                    ]);
                } catch {
                    urlFinalImagen = '';
                }
            }

            const lineasMensaje = [
                `Hola Maoli Nail Spa. Soy *${nombre}* y quiero agendar una cita:`,
                ``,
                `*Servicio:* ${servicio}`,
                `*Lugar:* ${modalidad}${modalidad === 'Servicio a domicilio' && direccion ? ` (${direccion})` : ''}`,
                `*Estilo:* ${tipoDiseno}${detalleDiseno ? ` - ${detalleDiseno}` : ''}`,
                `*Fecha y hora:* ${fecha} · ${horario}`
            ];

            if (tieneFoto) {
                if (urlFinalImagen) {
                    lineasMensaje.push(``, `*Foto de referencia:* ${urlFinalImagen}`);
                } else {
                    lineasMensaje.push(``, `*Foto de referencia:* Adjunto la imagen del diseño en este chat (${nombreArchivoActual}).`);
                }
            }

            lineasMensaje.push(``, `¿Tienen disponibilidad?`);

            const textoWhatsApp = lineasMensaje.join('\n');
            const urlWhatsApp = `https://api.whatsapp.com/send?phone=${telefonoWhatsApp}&text=${encodeURIComponent(textoWhatsApp)}`;

            mensaje.replaceChildren();

            const parrafoIntro = document.createElement('p');
            parrafoIntro.append(`Listo, ${nombre}. Guardamos su cita en su tarjeta y abriremos WhatsApp (314 254 3018) para confirmarla.`);
            mensaje.appendChild(parrafoIntro);

            if (tieneFoto) {
                const cajaFoto = document.createElement('div');
                cajaFoto.className = 'aviso-foto-whatsapp';

                if (srcPreviewGuardado && srcPreviewGuardado.startsWith('data:image/')) {
                    const thumb = document.createElement('img');
                    thumb.src = srcPreviewGuardado;
                    thumb.alt = 'Vista previa de su diseño';
                    thumb.className = 'miniatura-confirmacion';
                    cajaFoto.appendChild(thumb);
                }

                const infoFoto = document.createElement('div');
                const tituloFoto = document.createElement('p');
                const strongFoto = document.createElement('strong');
                strongFoto.textContent = urlFinalImagen
                    ? 'El enlace de su foto va incluido en el mensaje.'
                    : 'Si quiere mandar la foto directa, adjúntela al abrir el chat.';
                tituloFoto.appendChild(strongFoto);

                infoFoto.append(tituloFoto);

                if (archivoParaCompartir && navigator.canShare && navigator.canShare({ files: [archivoParaCompartir] })) {
                    const accionesFoto = document.createElement('div');
                    accionesFoto.className = 'acciones-foto-confirmacion';
                    const btnCompartir = document.createElement('button');
                    btnCompartir.type = 'button';
                    btnCompartir.className = 'boton-mini';
                    btnCompartir.textContent = 'Enviar foto directo desde el celular';
                    btnCompartir.addEventListener('click', async () => {
                        try {
                            await navigator.share({
                                files: [archivoParaCompartir],
                                text: textoWhatsApp
                            });
                        } catch {
                            // Cancelado por el usuario
                        }
                    });
                    accionesFoto.appendChild(btnCompartir);
                    infoFoto.appendChild(accionesFoto);
                }

                cajaFoto.appendChild(infoFoto);
                mensaje.appendChild(cajaFoto);
            }

            const contenedorBtn = document.createElement('div');
            contenedorBtn.className = 'contenedor-boton-confirmacion';
            const linkWa = document.createElement('a');
            linkWa.className = 'boton boton-whatsapp';
            linkWa.href = urlWhatsApp;
            linkWa.target = '_blank';
            linkWa.rel = 'noopener noreferrer';
            linkWa.textContent = 'Abrir WhatsApp para confirmar';
            contenedorBtn.appendChild(linkWa);
            mensaje.appendChild(contenedorBtn);

            mensaje.hidden = false;
            mensaje.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

            setTimeout(() => {
                window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
            }, 1200);

            formulario.reset();
            actualizarModalidad();
            limpiarEstadoFoto();
            irAPaso(1);
        });
    }
});
