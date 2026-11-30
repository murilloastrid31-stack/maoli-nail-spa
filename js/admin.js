// Controlador privado del panel de administración de tarjetas (corroborar, administrar y modificar)
document.addEventListener('DOMContentLoaded', () => {
    const CLAVE_SESION_ADMIN = 'maoli_admin_autenticado';
    const accesoBox = document.getElementById('acceso-equipo');
    const adminPanel = document.getElementById('admin-panel');
    const formPin = document.getElementById('form-pin');
    const inputPin = document.getElementById('input-pin');
    const errorPin = document.getElementById('error-pin');

    const listaTarjetasEl = document.getElementById('lista-tarjetas-admin');
    const inputBuscar = document.getElementById('buscar-cliente');
    const botonesFiltro = document.querySelectorAll('.btn-filtro');

    const totalActivasEl = document.getElementById('stat-activas');
    const totalListasEl = document.getElementById('stat-listas');
    const totalPendientesEl = document.getElementById('stat-pendientes');

    const btnToggleNueva = document.getElementById('btn-toggle-nueva');
    const cajaNueva = document.getElementById('caja-nueva-tarjeta');
    const formNuevaTarjeta = document.getElementById('form-nueva-tarjeta');

    const btnTogglePin = document.getElementById('btn-toggle-pin');
    const cajaCambiarPin = document.getElementById('caja-cambiar-pin');
    const formCambiarPin = document.getElementById('form-cambiar-pin');
    const mensajeAdmin = document.getElementById('mensaje-admin');
    const btnBloquear = document.getElementById('btn-bloquear-admin');

    let filtroActual = 'activas';
    let busquedaActual = '';

    function mostrarMensajeAdmin(texto) {
        if (!mensajeAdmin) return;
        mensajeAdmin.textContent = texto;
        mensajeAdmin.hidden = false;
        setTimeout(() => {
            mensajeAdmin.hidden = true;
        }, 3200);
    }

    function desbloquearPanel() {
        if (accesoBox) accesoBox.hidden = true;
        if (adminPanel) adminPanel.hidden = false;
        renderizarPanel();
    }

    function bloquearPanel() {
        try {
            sessionStorage.removeItem(CLAVE_SESION_ADMIN);
        } catch {
            // Silencioso
        }
        if (adminPanel) adminPanel.hidden = true;
        if (accesoBox) accesoBox.hidden = false;
        if (inputPin) inputPin.value = '';
    }

    try {
        if (sessionStorage.getItem(CLAVE_SESION_ADMIN) === '1') {
            desbloquearPanel();
        }
    } catch {
        // Silencioso
    }

    if (formPin) {
        formPin.addEventListener('submit', (e) => {
            e.preventDefault();
            if (errorPin) errorPin.hidden = true;
            const pin = inputPin ? inputPin.value.trim() : '';

            if (window.MaoliFidelidad && window.MaoliFidelidad.verificarPinAdmin(pin)) {
                try {
                    sessionStorage.setItem(CLAVE_SESION_ADMIN, '1');
                } catch {
                    // Silencioso
                }
                desbloquearPanel();
            } else if (errorPin) {
                errorPin.textContent = 'Clave incorrecta. Revise el número e intente de nuevo.';
                errorPin.hidden = false;
            }
        });
    }

    if (btnBloquear) {
        btnBloquear.addEventListener('click', bloquearPanel);
    }

    if (btnToggleNueva && cajaNueva) {
        btnToggleNueva.addEventListener('click', () => {
            cajaNueva.hidden = !cajaNueva.hidden;
            if (cajaCambiarPin) cajaCambiarPin.hidden = true;
        });
    }

    if (btnTogglePin && cajaCambiarPin) {
        btnTogglePin.addEventListener('click', () => {
            cajaCambiarPin.hidden = !cajaCambiarPin.hidden;
            if (cajaNueva) cajaNueva.hidden = true;
        });
    }

    if (formNuevaTarjeta) {
        formNuevaTarjeta.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('nueva-nombre').value.trim();
            const telefono = document.getElementById('nueva-telefono').value.trim();
            const servicioFav = document.getElementById('nueva-servicio').value;
            const primerServicio = document.getElementById('nueva-primer-servicio').value;
            const fecha = document.getElementById('nueva-fecha').value;

            if (!nombre || !telefono) return;

            const tarjeta = window.MaoliFidelidad.obtenerOCrearTarjeta({
                nombre,
                telefono,
                servicioFavorito: servicioFav
            });

            if (primerServicio) {
                window.MaoliFidelidad.registrarServicio({
                    telefono,
                    nombre,
                    servicio: primerServicio,
                    fecha: fecha || new Date().toISOString().split('T')[0],
                    estado: 'confirmado',
                    nota: 'Registrado en salón'
                });
            }

            formNuevaTarjeta.reset();
            cajaNueva.hidden = true;
            mostrarMensajeAdmin(`Tarjeta guardada para ${tarjeta.nombre}.`);
            renderizarPanel();
        });
    }

    if (formCambiarPin) {
        formCambiarPin.addEventListener('submit', (e) => {
            e.preventDefault();
            const pinNuevo = document.getElementById('nuevo-pin').value.trim();
            if (window.MaoliFidelidad.cambiarPinAdmin(pinNuevo)) {
                formCambiarPin.reset();
                cajaCambiarPin.hidden = true;
                mostrarMensajeAdmin('Clave de acceso actualizada.');
            } else {
                mostrarMensajeAdmin('La clave debe tener al menos 4 dígitos.');
            }
        });
    }

    if (inputBuscar) {
        inputBuscar.addEventListener('input', (e) => {
            busquedaActual = e.target.value.trim().toLowerCase();
            renderizarPanel();
        });
    }

    botonesFiltro.forEach((btn) => {
        btn.addEventListener('click', () => {
            filtroActual = btn.dataset.filtro;
            botonesFiltro.forEach((b) => b.classList.toggle('activo', b === btn));
            renderizarPanel();
        });
    });

    function crearSelectServicios(valorActual) {
        const opciones = [
            'Manicure Spa',
            'Pedicure Spa Profundo',
            'Esmaltado Semipermanente',
            'Extensiones Acrílicas',
            'Nail Art Personalizado',
            'Baño de Parafina'
        ];
        const select = document.createElement('select');
        select.className = 'input-inline';
        opciones.forEach((op) => {
            const opt = document.createElement('option');
            opt.value = op;
            opt.textContent = op;
            if (op === valorActual) opt.selected = true;
            select.appendChild(opt);
        });
        return select;
    }

    function renderizarPanel() {
        if (!window.MaoliFidelidad || !listaTarjetasEl) return;

        const tarjetas = window.MaoliFidelidad.cargarTarjetas();

        // Actualizar métricas
        let activas = 0;
        let listas30 = 0;
        let pendientesTotal = 0;

        tarjetas.forEach((t) => {
            const prog = window.MaoliFidelidad.calcularProgreso(t);
            if (t.activa !== false) activas++;
            if (prog.tieneDescuento30) listas30++;
            pendientesTotal += prog.pendientes;
        });

        if (totalActivasEl) totalActivasEl.textContent = String(activas);
        if (totalListasEl) totalListasEl.textContent = String(listas30);
        if (totalPendientesEl) totalPendientesEl.textContent = String(pendientesTotal);

        const filtradas = tarjetas.filter((t) => {
            const prog = window.MaoliFidelidad.calcularProgreso(t);
            const coincideTexto = !busquedaActual
                || (t.nombre || '').toLowerCase().includes(busquedaActual)
                || (t.telefono || '').toLowerCase().includes(busquedaActual);

            if (!coincideTexto) return false;
            if (filtroActual === 'activas') return t.activa !== false;
            if (filtroActual === 'descuento') return prog.tieneDescuento30;
            if (filtroActual === 'pendientes') return prog.pendientes > 0;
            return true;
        });

        listaTarjetasEl.replaceChildren();

        if (!filtradas.length) {
            const vacio = document.createElement('div');
            vacio.className = 'card-admin-cliente';
            const p = document.createElement('p');
            p.textContent = 'No hay tarjetas que coincidan con este filtro.';
            vacio.appendChild(p);
            listaTarjetasEl.appendChild(vacio);
            return;
        }

        filtradas.forEach((t) => {
            const prog = window.MaoliFidelidad.calcularProgreso(t);
            const card = document.createElement('article');
            card.className = `card-admin-cliente ${t.activa === false ? 'pausada' : ''}`;

            // Cabecera de la tarjeta
            const top = document.createElement('div');
            top.className = 'card-admin-top';

            const info = document.createElement('div');
            info.className = 'info-cliente-admin';
            const h3 = document.createElement('h3');
            h3.textContent = t.nombre;
            const meta = document.createElement('div');
            meta.className = 'meta-cliente';
            const sTel = document.createElement('span');
            sTel.textContent = `WhatsApp: ${t.telefono}`;
            const sFav = document.createElement('span');
            sFav.textContent = `Favorito: ${t.servicioFavorito || 'Sin definir'}`;
            const sRed = document.createElement('span');
            sRed.textContent = `Servicios gratis redimidos: ${prog.redimidos}`;
            meta.append(sTel, sFav, sRed);
            info.append(h3, meta);

            const badges = document.createElement('div');
            badges.className = 'estado-badges';
            const pillSellos = document.createElement('span');
            pillSellos.className = 'pill-sellos';
            pillSellos.textContent = `${prog.progresoVisual} de 8 sellos`;
            badges.appendChild(pillSellos);

            if (prog.tieneDescuento30) {
                const pillGratis = document.createElement('span');
                pillGratis.className = 'pill-descuento';
                pillGratis.textContent = '8vo servicio GRATIS listo';
                badges.appendChild(pillGratis);
            }

            top.append(info, badges);
            card.appendChild(top);

            // Botones de administración de la tarjeta (modificar, pausar, aplicar 30%, eliminar)
            const acciones = document.createElement('div');
            acciones.className = 'acciones-tarjeta-admin';

            const btnEditarCliente = document.createElement('button');
            btnEditarCliente.type = 'button';
            btnEditarCliente.className = 'btn-chico';
            btnEditarCliente.textContent = 'Modificar datos';

            const btnPausar = document.createElement('button');
            btnPausar.type = 'button';
            btnPausar.className = 'btn-chico';
            btnPausar.textContent = t.activa === false ? 'Activar tarjeta' : 'Pausar tarjeta';
            btnPausar.addEventListener('click', () => {
                const todas = window.MaoliFidelidad.cargarTarjetas();
                const obj = todas.find((x) => x.id === t.id);
                if (obj) {
                    obj.activa = obj.activa === false;
                    window.MaoliFidelidad.guardarTarjetas(todas);
                    mostrarMensajeAdmin(`Tarjeta de ${obj.nombre} ${obj.activa ? 'activada' : 'pausada'}.`);
                    renderizarPanel();
                }
            });

            acciones.append(btnEditarCliente, btnPausar);

            if (prog.tieneDescuento30) {
                const btnAplicarGratis = document.createElement('button');
                btnAplicarGratis.type = 'button';
                btnAplicarGratis.className = 'btn-chico acento';
                btnAplicarGratis.textContent = 'Aplicar servicio gratis y nuevo ciclo';
                btnAplicarGratis.addEventListener('click', () => {
                    const todas = window.MaoliFidelidad.cargarTarjetas();
                    const obj = todas.find((x) => x.id === t.id);
                    if (obj) {
                        obj.descuentosRedimidos = (Number(obj.descuentosRedimidos) || 0) + 1;
                        window.MaoliFidelidad.guardarTarjetas(todas);
                        mostrarMensajeAdmin(`Servicio gratis aplicado a ${obj.nombre}. Nuevo ciclo iniciado.`);
                        renderizarPanel();
                    }
                });
                acciones.appendChild(btnAplicarGratis);
            }

            const btnEliminarCard = document.createElement('button');
            btnEliminarCard.type = 'button';
            btnEliminarCard.className = 'btn-chico';
            btnEliminarCard.textContent = 'Eliminar tarjeta';
            btnEliminarCard.addEventListener('click', () => {
                const todas = window.MaoliFidelidad.cargarTarjetas().filter((x) => x.id !== t.id);
                window.MaoliFidelidad.guardarTarjetas(todas);
                mostrarMensajeAdmin(`Tarjeta de ${t.nombre} eliminada.`);
                renderizarPanel();
            });
            acciones.appendChild(btnEliminarCard);

            card.appendChild(acciones);

            // Caja oculta para modificar nombre / teléfono del cliente
            const formEditCliente = document.createElement('form');
            formEditCliente.className = 'grid-form-admin';
            formEditCliente.hidden = true;

            const lNom = document.createElement('label');
            lNom.textContent = 'Nombre';
            const inNom = document.createElement('input');
            inNom.className = 'input-inline';
            inNom.value = t.nombre;
            inNom.required = true;
            lNom.appendChild(inNom);

            const lTel = document.createElement('label');
            lTel.textContent = 'WhatsApp';
            const inTel = document.createElement('input');
            inTel.className = 'input-inline';
            inTel.value = t.telefono;
            inTel.required = true;
            lTel.appendChild(inTel);

            const lFav = document.createElement('label');
            lFav.textContent = 'Servicio favorito';
            const selFav = crearSelectServicios(t.servicioFavorito || 'Manicure Spa');
            lFav.appendChild(selFav);

            const btnGuardarCliente = document.createElement('button');
            btnGuardarCliente.type = 'submit';
            btnGuardarCliente.className = 'btn-chico ok';
            btnGuardarCliente.textContent = 'Guardar cambios';

            formEditCliente.append(lNom, lTel, lFav, btnGuardarCliente);
            formEditCliente.addEventListener('submit', (e) => {
                e.preventDefault();
                const todas = window.MaoliFidelidad.cargarTarjetas();
                const obj = todas.find((x) => x.id === t.id);
                if (obj) {
                    obj.nombre = inNom.value.trim();
                    obj.telefono = inTel.value.trim();
                    obj.servicioFavorito = selFav.value;
                    window.MaoliFidelidad.guardarTarjetas(todas);
                    mostrarMensajeAdmin(`Datos de ${obj.nombre} actualizados.`);
                    renderizarPanel();
                }
            });

            btnEditarCliente.addEventListener('click', () => {
                formEditCliente.hidden = !formEditCliente.hidden;
            });

            card.appendChild(formEditCliente);

            // Tabla de servicios de esta clienta (para corroborar o modificar)
            const tablaWrap = document.createElement('div');
            tablaWrap.className = 'tabla-contenedor';
            const tabla = document.createElement('table');
            tabla.className = 'tabla-admin-servicios';

            const thead = document.createElement('thead');
            const trHead = document.createElement('tr');
            ['Servicio', 'Fecha', 'Estado', 'Acciones'].forEach((col) => {
                const th = document.createElement('th');
                th.textContent = col;
                trHead.appendChild(th);
            });
            thead.appendChild(trHead);
            tabla.appendChild(thead);

            const tbody = document.createElement('tbody');
            const listaServicios = [...(t.servicios || [])].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

            if (!listaServicios.length) {
                const trVacio = document.createElement('tr');
                const tdVacio = document.createElement('td');
                tdVacio.colSpan = 4;
                tdVacio.textContent = 'Sin servicios registrados todavía.';
                trVacio.appendChild(tdVacio);
                tbody.appendChild(trVacio);
            } else {
                listaServicios.forEach((srv) => {
                    const tr = document.createElement('tr');

                    const tdSrv = document.createElement('td');
                    const selSrv = crearSelectServicios(srv.nombre);
                    selSrv.addEventListener('change', () => {
                        const todas = window.MaoliFidelidad.cargarTarjetas();
                        const obj = todas.find((x) => x.id === t.id);
                        const item = obj && obj.servicios.find((s) => s.id === srv.id);
                        if (item) {
                            item.nombre = selSrv.value;
                            window.MaoliFidelidad.guardarTarjetas(todas);
                            mostrarMensajeAdmin('Servicio modificado.');
                        }
                    });
                    tdSrv.appendChild(selSrv);

                    const tdFecha = document.createElement('td');
                    const inFecha = document.createElement('input');
                    inFecha.type = 'date';
                    inFecha.className = 'input-inline';
                    inFecha.value = srv.fecha || '';
                    inFecha.addEventListener('change', () => {
                        const todas = window.MaoliFidelidad.cargarTarjetas();
                        const obj = todas.find((x) => x.id === t.id);
                        const item = obj && obj.servicios.find((s) => s.id === srv.id);
                        if (item) {
                            item.fecha = inFecha.value;
                            window.MaoliFidelidad.guardarTarjetas(todas);
                            mostrarMensajeAdmin('Fecha actualizada.');
                        }
                    });
                    tdFecha.appendChild(inFecha);

                    const tdEstado = document.createElement('td');
                    const badgeEstado = document.createElement('span');
                    const esConf = srv.estado === 'confirmado';
                    badgeEstado.className = `estado-pill ${esConf ? 'confirmado' : 'pendiente'}`;
                    badgeEstado.textContent = esConf ? 'Confirmado' : 'Por confirmar';
                    tdEstado.appendChild(badgeEstado);

                    const tdAcc = document.createElement('td');
                    tdAcc.className = 'celda-acciones';

                    const btnCorroborar = document.createElement('button');
                    btnCorroborar.type = 'button';
                    btnCorroborar.className = `btn-chico ${esConf ? '' : 'ok'}`;
                    btnCorroborar.textContent = esConf ? 'Pasar a pendiente' : 'Corroborar';
                    btnCorroborar.addEventListener('click', () => {
                        const todas = window.MaoliFidelidad.cargarTarjetas();
                        const obj = todas.find((x) => x.id === t.id);
                        const item = obj && obj.servicios.find((s) => s.id === srv.id);
                        if (item) {
                            item.estado = item.estado === 'confirmado' ? 'pendiente' : 'confirmado';
                            window.MaoliFidelidad.guardarTarjetas(todas);
                            mostrarMensajeAdmin(item.estado === 'confirmado' ? 'Servicio corroborado y sumado al sello.' : 'Servicio marcado por confirmar.');
                            renderizarPanel();
                        }
                    });

                    const btnQuitarSrv = document.createElement('button');
                    btnQuitarSrv.type = 'button';
                    btnQuitarSrv.className = 'btn-chico';
                    btnQuitarSrv.textContent = 'Quitar';
                    btnQuitarSrv.addEventListener('click', () => {
                        const todas = window.MaoliFidelidad.cargarTarjetas();
                        const obj = todas.find((x) => x.id === t.id);
                        if (obj) {
                            obj.servicios = obj.servicios.filter((s) => s.id !== srv.id);
                            window.MaoliFidelidad.guardarTarjetas(todas);
                            mostrarMensajeAdmin('Registro eliminado.');
                            renderizarPanel();
                        }
                    });

                    tdAcc.append(btnCorroborar, btnQuitarSrv);
                    tr.append(tdSrv, tdFecha, tdEstado, tdAcc);
                    tbody.appendChild(tr);
                });
            }

            tabla.appendChild(tbody);
            tablaWrap.appendChild(tabla);
            card.appendChild(tablaWrap);

            // Formulario rápido para sumar nuevo servicio tomado en salón
            const formAdd = document.createElement('form');
            formAdd.className = 'form-agregar-servicio';

            const selNuevoSrv = crearSelectServicios(t.servicioFavorito || 'Manicure Spa');
            const inNuevaFecha = document.createElement('input');
            inNuevaFecha.type = 'date';
            inNuevaFecha.className = 'input-inline';
            inNuevaFecha.value = new Date().toISOString().split('T')[0];
            inNuevaFecha.required = true;

            const inNota = document.createElement('input');
            inNota.type = 'text';
            inNota.className = 'input-inline';
            inNota.placeholder = 'Nota breve (ej. En el salón)';
            inNota.maxLength = 60;

            const btnAdd = document.createElement('button');
            btnAdd.type = 'submit';
            btnAdd.className = 'btn-chico acento';
            btnAdd.textContent = 'Sumar servicio';

            formAdd.append(selNuevoSrv, inNuevaFecha, inNota, btnAdd);
            formAdd.addEventListener('submit', (e) => {
                e.preventDefault();
                window.MaoliFidelidad.registrarServicio({
                    telefono: t.telefono,
                    nombre: t.nombre,
                    servicio: selNuevoSrv.value,
                    fecha: inNuevaFecha.value,
                    estado: 'confirmado',
                    nota: inNota.value.trim() || 'Confirmado en salón'
                });
                mostrarMensajeAdmin(`Nuevo servicio sumado a ${t.nombre}.`);
                renderizarPanel();
            });

            card.appendChild(formAdd);
            listaTarjetasEl.appendChild(card);
        });
    }
});