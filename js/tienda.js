// Tienda de productos Maoli Nail Spa (exclusiva para usuarias registradas)
// - En computador (> 768 px): ejecuta los archivos reales producto.py, productos.py y tienda_web.py con Pyodide
// - En celular (<= 768 px): usa la versión ligera directa en HTML/JS para carga instantánea
document.addEventListener('DOMContentLoaded', () => {
    const gate = document.getElementById('gate-tienda');
    const tienda = document.getElementById('tienda-activa');
    const form = document.getElementById('gate-tienda-form');
    const campoTel = document.getElementById('gate-tienda-tel');
    const alerta = document.getElementById('gate-tienda-alerta');
    const saludo = document.getElementById('saludo-tienda');
    const badgeMotor = document.getElementById('estado-motor-py');
    const panelConsola = document.getElementById('panel-consola-py');
    const logConsola = document.getElementById('log-python-poo');

    const grid = document.getElementById('grid-productos');
    const listaCarrito = document.getElementById('lista-carrito');
    const totalPill = document.getElementById('carrito-total-pill');
    const conteoTop = document.getElementById('conteo-carrito-top');
    const estadoPedido = document.getElementById('estado-pedido');
    const btnConfirmar = document.getElementById('btn-confirmar-pedido');
    const btnVaciar = document.getElementById('btn-vaciar-carrito');
    const btnWa = document.getElementById('btn-whatsapp-pedido');

    const modal = document.getElementById('modal-producto');
    const btnCerrarModal = document.getElementById('btn-cerrar-modal');
    const btnModalAgregar = document.getElementById('btn-modal-agregar');

    // Catálogo local ligero (usado en celular y mientras arranca Python en computador)
    const productosLocales = [
        {
            indice: 0,
            clase: 'Mantequilla',
            categoria: 'Hidratación',
            nombre: 'Mantequilla Vainilla y Karité',
            precio: 38000,
            stock: 10,
            imagen: 'tienda_productos_poo/imagenes/mantequilla.jpg',
            detalle: 'Mantequilla corporal | Aroma: Vainilla | Peso: 200 g',
            beneficio: 'Nutre la piel seca de manos y piernas con textura cremosa.',
            uso: 'Aplicar después del baño con un masaje suave.'
        },
        {
            indice: 1,
            clase: 'Mantequilla',
            categoria: 'Hidratación',
            nombre: 'Mantequilla Frutos Rojos',
            precio: 40000,
            stock: 8,
            imagen: 'tienda_productos_poo/imagenes/mantequilla.jpg',
            detalle: 'Mantequilla corporal | Aroma: Frutos rojos | Peso: 200 g',
            beneficio: 'Nutre la piel seca de manos y piernas con textura cremosa.',
            uso: 'Aplicar después del baño con un masaje suave.'
        },
        {
            indice: 2,
            clase: 'Crema',
            categoria: 'Hidratación',
            nombre: 'Crema de Rosas y Avena',
            precio: 28000,
            stock: 12,
            imagen: 'tienda_productos_poo/imagenes/crema.jpg',
            detalle: 'Crema hidratante | Piel: Piel seca | Envase: 150 ml',
            beneficio: 'Hidrata a diario sin dejar sensación grasosa en las manos.',
            uso: 'Aplicar en manos y pies después de lavarse.'
        },
        {
            indice: 3,
            clase: 'Crema',
            categoria: 'Hidratación',
            nombre: 'Crema de Coco y Aloe',
            precio: 26000,
            stock: 15,
            imagen: 'tienda_productos_poo/imagenes/crema.jpg',
            detalle: 'Crema hidratante | Piel: Todo tipo | Envase: 150 ml',
            beneficio: 'Hidrata a diario sin dejar sensación grasosa en las manos.',
            uso: 'Aplicar en manos y pies después de lavarse.'
        },
        {
            indice: 4,
            clase: 'Oleo',
            categoria: 'Hidratación',
            nombre: 'Óleo de Almendras y Vitamina E',
            precio: 24000,
            stock: 14,
            imagen: 'tienda_productos_poo/imagenes/oleo.jpg',
            detalle: 'Óleo hidratante | Base: Almendras | Envase: 30 ml',
            beneficio: 'Suaviza cutículas secas, da brillo y evita pellejitos.',
            uso: 'Poner una gota en cada cutícula antes de dormir.'
        },
        {
            indice: 5,
            clase: 'Oleo',
            categoria: 'Hidratación',
            nombre: 'Óleo de Jojoba Cutículas',
            precio: 26000,
            stock: 10,
            imagen: 'tienda_productos_poo/imagenes/oleo.jpg',
            detalle: 'Óleo hidratante | Base: Jojoba | Envase: 15 ml',
            beneficio: 'Suaviza cutículas secas, da brillo y evita pellejitos.',
            uso: 'Poner una gota en cada cutícula antes de dormir.'
        },
        {
            indice: 6,
            clase: 'Base',
            categoria: 'Fortalecer',
            nombre: 'Base de Biotina y Calcio',
            precio: 22000,
            stock: 16,
            imagen: 'tienda_productos_poo/imagenes/base.jpg',
            detalle: 'Base fortalecedora | Activo: Biotina y calcio | Brillo natural',
            beneficio: 'Endurece uñas débiles o en capas para que crezcan fuertes.',
            uso: 'Aplicar una capa fina sobre la uña limpia antes del esmalte.'
        },
        {
            indice: 7,
            clase: 'Base',
            categoria: 'Fortalecer',
            nombre: 'Base de Ajo y Queratina',
            precio: 25000,
            stock: 11,
            imagen: 'tienda_productos_poo/imagenes/base.jpg',
            detalle: 'Base fortalecedora | Activo: Ajo y queratina | Transparente',
            beneficio: 'Endurece uñas débiles o en capas para que crezcan fuertes.',
            uso: 'Aplicar una capa fina sobre la uña limpia antes del esmalte.'
        }
    ];

    let filtroActual = 'Todos';
    let carritoLocal = [];
    let clientaActiva = null;
    let indiceModal = null;

    // Estado del motor real de Python (solo en computador > 768 px)
    const esComputador = window.innerWidth > 768;
    let pyModulo = null;
    let pyCargando = false;
    const historialPy = [];

    function precioBonito(valor) {
        return '$' + Number(valor || 0).toLocaleString('es-CO');
    }

    function registrarLogPy(linea) {
        historialPy.push(linea);
        if (historialPy.length > 14) historialPy.shift();
        if (logConsola) {
            logConsola.textContent = historialPy.join('\n');
        }
    }

    function pyAObjeto(proxy) {
        if (!proxy) return null;
        if (typeof proxy.toJs === 'function') {
            const plano = proxy.toJs({ dict_converter: Object.fromEntries });
            proxy.destroy();
            return plano;
        }
        return proxy;
    }

    function cargarScriptExterno(url) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.async = true;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    async function iniciarMotorPython() {
        if (!esComputador) {
            if (badgeMotor) badgeMotor.textContent = 'Modo celular rápido (HTML)';
            return;
        }
        if (pyModulo || pyCargando) return;
        pyCargando = true;

        if (badgeMotor) badgeMotor.textContent = 'Cargando motor Python (producto.py + productos.py)...';
        if (panelConsola) panelConsola.hidden = false;
        registrarLogPy('>>> Iniciando Python en el navegador (Pyodide)...');

        try {
            if (typeof window.loadPyodide !== 'function') {
                await cargarScriptExterno('https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js');
            }
            const pyodide = await window.loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/'
            });

            // Cargar los archivos reales .py del proyecto POO
            const archivos = ['producto.py', 'productos.py', 'tienda_web.py'];
            for (const nombre of archivos) {
                const resp = await fetch('tienda_productos_poo/' + nombre);
                if (!resp.ok) throw new Error('No se pudo leer ' + nombre);
                const codigo = await resp.text();
                pyodide.FS.writeFile(nombre, codigo, { encoding: 'utf8' });
                registrarLogPy('>>> Cargado archivo real: tienda_productos_poo/' + nombre);
            }

            pyodide.runPython('import sys\nif "." not in sys.path:\n    sys.path.insert(0, ".")');
            pyModulo = pyodide.pyimport('tienda_web');

            // Si la clienta agregó algo mientras cargaba Python, sincronizarlo al carrito Python
            if (carritoLocal.length > 0) {
                carritoLocal.forEach((item) => {
                    pyAObjeto(pyModulo.agregar_producto(item.indice));
                });
                carritoLocal = [];
            }

            if (badgeMotor) {
                badgeMotor.textContent = 'Motor Python activo (producto.py + productos.py)';
                badgeMotor.classList.add('python-activo');
            }
            registrarLogPy('>>> Motor Python listo: 4 pilares POO activos en computador.');
            pintarCatalogo();
            pintarCarrito();
        } catch {
            if (badgeMotor) badgeMotor.textContent = 'Tienda HTML activa (Python listo para servidor web)';
            registrarLogPy('>>> Sin conexión al motor Python Web; la tienda sigue funcionando en modo HTML.');
        } finally {
            pyCargando = false;
        }
    }

    function obtenerUsuarioRegistrado() {
        try {
            const raw = localStorage.getItem('maoli_clienta') || localStorage.getItem('lumina_clienta');
            const parsed = raw ? JSON.parse(raw) : null;
            if (!parsed || !parsed.nombre) return null;
            if (window.MaoliFidelidad && parsed.telefono) {
                const tarjeta = window.MaoliFidelidad.buscarTarjetaPorClienta(parsed);
                if (!tarjeta) return null;
            }
            return parsed;
        } catch {
            return null;
        }
    }

    function abrirTiendaPara(clienta) {
        clientaActiva = clienta;
        if (gate) gate.hidden = true;
        if (tienda) tienda.hidden = false;
        if (saludo) saludo.textContent = clienta.nombre;
        pintarCatalogo();
        pintarCarrito();
        iniciarMotorPython();
    }

    function revisarAcceso() {
        const usuaria = obtenerUsuarioRegistrado();
        if (usuaria) {
            abrirTiendaPara(usuaria);
        } else {
            if (gate) gate.hidden = false;
            if (tienda) tienda.hidden = true;
        }
    }

    // Validación estricta: solo deja entrar si el número ya está registrado en la página principal
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (alerta) alerta.hidden = true;
            const tel = campoTel ? campoTel.value.trim() : '';

            if (!tel) {
                if (alerta) {
                    alerta.textContent = 'Escriba el número de celular registrado en la página principal.';
                    alerta.hidden = false;
                }
                return;
            }

            const tarjeta = window.MaoliFidelidad
                ? window.MaoliFidelidad.buscarTarjetaPorClienta({ telefono: tel })
                : null;

            if (tarjeta) {
                const perfil = {
                    nombre: tarjeta.nombre,
                    telefono: tarjeta.telefono,
                    email: tarjeta.email || '',
                    servicio: tarjeta.servicioFavorito || ''
                };
                localStorage.setItem('maoli_clienta', JSON.stringify(perfil));
                if (typeof actualizarBotonNavegacion === 'function') actualizarBotonNavegacion();
                abrirTiendaPara(perfil);
            } else {
                if (alerta) {
                    alerta.textContent = 'Este número no aparece registrado en la página principal. Regístrese primero en "Mi tarjeta" para entrar a la tienda.';
                    alerta.hidden = false;
                }
            }
        });
    }

    function obtenerListaFiltrada() {
        if (pyModulo) {
            const listaPy = pyAObjeto(pyModulo.obtener_productos(filtroActual));
            registrarLogPy(`>>> tienda_web.obtener_productos("${filtroActual}") -> ${listaPy.length} objetos Producto`);
            return listaPy;
        }
        return productosLocales.filter((p) => {
            if (filtroActual === 'Todos') return true;
            if (filtroActual === 'Hidratación' || filtroActual === 'Fortalecer') return p.categoria === filtroActual;
            return p.clase === filtroActual;
        });
    }

    function agregarAlCarritoPorIndice(indice) {
        if (pyModulo) {
            const res = pyAObjeto(pyModulo.agregar_producto(indice));
            registrarLogPy(`>>> tienda_web.agregar_producto(${indice}) -> ${res.mensaje}`);
            if (!res.ok && estadoPedido) {
                estadoPedido.textContent = res.mensaje;
                estadoPedido.hidden = false;
                return;
            }
            if (estadoPedido) estadoPedido.hidden = true;
            pintarCarrito();
            return;
        }

        const prod = productosLocales[indice];
        if (!prod || prod.stock <= 0) return;
        const enCarrito = carritoLocal.filter((x) => x.indice === prod.indice).length;
        if (enCarrito >= prod.stock) {
            if (estadoPedido) {
                estadoPedido.textContent = 'Ya agregó todas las unidades disponibles de ' + prod.nombre + '.';
                estadoPedido.hidden = false;
            }
            return;
        }
        carritoLocal.push(prod);
        if (estadoPedido) estadoPedido.hidden = true;
        pintarCarrito();
    }

    function abrirModal(indice) {
        if (!modal) return;
        const prod = pyModulo
            ? pyAObjeto(pyModulo.obtener_uno(indice))
            : productosLocales[indice];
        if (!prod) return;

        if (pyModulo) {
            registrarLogPy(`>>> ${prod.clase}.beneficio() + ${prod.clase}.uso() [Polimorfismo]`);
        }

        indiceModal = indice;
        document.getElementById('modal-prod-img').src = prod.imagen;
        document.getElementById('modal-prod-img').alt = prod.nombre;
        document.getElementById('modal-prod-cat').textContent = `${prod.categoria} · Clase ${prod.clase} · Stock: ${prod.stock}`;
        document.getElementById('modal-prod-titulo').textContent = prod.nombre;
        document.getElementById('modal-prod-detalle').textContent = prod.detalle;
        document.getElementById('modal-prod-beneficio').textContent = prod.beneficio;
        document.getElementById('modal-prod-uso').textContent = prod.uso;
        document.getElementById('modal-prod-precio').textContent = prod.precio_texto || precioBonito(prod.precio);
        modal.hidden = false;
    }

    if (btnCerrarModal && modal) {
        btnCerrarModal.addEventListener('click', () => { modal.hidden = true; });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.hidden = true;
        });
    }

    if (btnModalAgregar && modal) {
        btnModalAgregar.addEventListener('click', () => {
            if (indiceModal !== null) {
                agregarAlCarritoPorIndice(indiceModal);
                modal.hidden = true;
            }
        });
    }

    function pintarCatalogo() {
        if (!grid) return;
        const visibles = obtenerListaFiltrada();

        grid.replaceChildren();
        visibles.forEach((prod) => {
            const card = document.createElement('article');
            card.className = 'card-producto';
            card.innerHTML = `
                <div>
                    <div class="prod-media">
                        <span class="prod-badge">${prod.categoria}</span>
                        <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
                    </div>
                    <div class="prod-body">
                        <span class="prod-sub">${prod.detalle}</span>
                        <h3>${prod.nombre}</h3>
                        <p class="prod-desc">${prod.beneficio}</p>
                        <div class="prod-precio-fila">
                            <strong>${prod.precio_texto || precioBonito(prod.precio)}</strong>
                            <small>Disponibles: ${prod.stock}</small>
                        </div>
                        <div class="prod-acciones">
                            <button type="button" class="boton pop btn-add">Agregar</button>
                            <button type="button" class="boton suave btn-ver">Ver ficha</button>
                        </div>
                    </div>
                </div>
            `;
            card.querySelector('.btn-add').addEventListener('click', () => agregarAlCarritoPorIndice(prod.indice));
            card.querySelector('.btn-ver').addEventListener('click', () => abrirModal(prod.indice));
            grid.appendChild(card);
        });
    }

    function pintarCarrito() {
        if (!listaCarrito) return;
        let items = [];
        let total = 0;

        if (pyModulo) {
            const datos = pyAObjeto(pyModulo.obtener_carrito());
            items = datos.items || [];
            total = datos.total || 0;
        } else {
            items = carritoLocal.map((item, pos) => ({
                pos,
                nombre: item.nombre,
                precio: item.precio,
                precio_texto: precioBonito(item.precio)
            }));
            total = carritoLocal.reduce((acc, item) => acc + item.precio, 0);
        }

        if (totalPill) totalPill.textContent = precioBonito(total);
        if (conteoTop) conteoTop.textContent = String(items.length);

        listaCarrito.replaceChildren();
        if (items.length === 0) {
            const p = document.createElement('p');
            p.className = 'carrito-vacio';
            p.textContent = 'Su carrito está vacío. Toque "Agregar" en cualquier producto para armar su pedido.';
            listaCarrito.appendChild(p);
        } else {
            items.forEach((item) => {
                const row = document.createElement('div');
                row.className = 'item-carrito';
                row.innerHTML = `
                    <div>
                        <strong>${item.nombre}</strong>
                        <small>${item.precio_texto || precioBonito(item.precio)}</small>
                    </div>
                    <button type="button" class="btn-quitar" aria-label="Quitar ${item.nombre}">×</button>
                `;
                row.querySelector('.btn-quitar').addEventListener('click', () => {
                    if (pyModulo) {
                        pyModulo.quitar_producto(item.pos);
                        registrarLogPy(`>>> tienda_web.quitar_producto(${item.pos})`);
                    } else {
                        carritoLocal.splice(item.pos, 1);
                    }
                    pintarCarrito();
                });
                listaCarrito.appendChild(row);
            });
        }

        if (btnWa) {
            const nom = clientaActiva ? clientaActiva.nombre : 'Clienta Maoli';
            const tel = clientaActiva ? clientaActiva.telefono : '';
            const detalle = items.length
                ? items.map((i) => `- ${i.nombre} (${i.precio_texto || precioBonito(i.precio)})`).join('\n')
                : 'Consulta general de la tienda';
            const msg = encodeURIComponent(
                `Hola Maoli Nail Spa, soy ${nom} (${tel}). Quiero pedir en la tienda:\n${detalle}\nTotal: ${precioBonito(total)}`
            );
            btnWa.href = `https://wa.me/573142543018?text=${msg}`;
        }
    }

    if (btnConfirmar) {
        btnConfirmar.addEventListener('click', () => {
            if (pyModulo) {
                const res = pyAObjeto(pyModulo.confirmar_compra());
                registrarLogPy(`>>> tienda_web.confirmar_compra() -> ${res.mensaje}`);
                if (estadoPedido) {
                    estadoPedido.textContent = res.mensaje;
                    estadoPedido.hidden = false;
                }
                if (res.ok) {
                    pintarCatalogo();
                    pintarCarrito();
                }
                return;
            }

            if (carritoLocal.length === 0) {
                if (estadoPedido) {
                    estadoPedido.textContent = 'Agregue al menos un producto antes de confirmar.';
                    estadoPedido.hidden = false;
                }
                return;
            }
            const total = carritoLocal.reduce((acc, i) => acc + i.precio, 0);
            carritoLocal.forEach((item) => {
                if (item.stock > 0) item.stock -= 1;
            });
            carritoLocal = [];
            pintarCatalogo();
            pintarCarrito();
            if (estadoPedido) {
                estadoPedido.textContent = `Pedido confirmado por ${precioBonito(total)}. Puede recogerlo en el salón o pedir domicilio por WhatsApp.`;
                estadoPedido.hidden = false;
            }
        });
    }

    if (btnVaciar) {
        btnVaciar.addEventListener('click', () => {
            if (pyModulo) {
                pyModulo.vaciar_todo();
                registrarLogPy('>>> tienda_web.vaciar_todo()');
            } else {
                carritoLocal = [];
            }
            if (estadoPedido) estadoPedido.hidden = true;
            pintarCarrito();
        });
    }

    document.querySelectorAll('.filtro-tienda').forEach((btn) => {
        btn.addEventListener('click', () => {
            filtroActual = btn.dataset.filtro || 'Todos';
            document.querySelectorAll('.filtro-tienda').forEach((b) => {
                const act = b === btn;
                b.classList.toggle('activo', act);
                b.setAttribute('aria-selected', act ? 'true' : 'false');
            });
            pintarCatalogo();
        });
    });

    revisarAcceso();
});
