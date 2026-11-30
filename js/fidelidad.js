// Módulo compartido de tarjetas de fidelidad y beneficios (8vo servicio con 30% de descuento)
(function () {
    const CLAVE_TARJETAS = 'maoli_tarjetas_fidelidad';
    const CLAVE_PIN_HASH = 'maoli_admin_pin_hash';

    // Hash simple determinístico compatible con http:// y file:// para validar el PIN del equipo
    function hashPin(texto) {
        let h1 = 0xdeadbeef;
        let h2 = 0x41c6ce57;
        for (let i = 0; i < texto.length; i++) {
            const ch = texto.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    }

    const PIN_POR_DEFECTO_HASH = hashPin('2026');

    function normalizarTelefono(tel) {
        if (typeof tel !== 'string') return '';
        let digitos = tel.replace(/\D/g, '');
        if (digitos.startsWith('57') && digitos.length === 12) {
            digitos = digitos.slice(2);
        }
        return digitos;
    }

    function crearSemillaInicial() {
        return [
            {
                id: 'card-3142543018',
                nombre: 'Mariana López',
                telefono: '314 254 3018',
                email: 'mariana@ejemplo.com',
                servicioFavorito: 'Manicure Spa',
                activa: true,
                descuentosRedimidos: 0,
                servicios: [
                    { id: 'srv-101', nombre: 'Manicure Spa', fecha: '2026-08-14', estado: 'confirmado', nota: 'Tono rosa lechoso' },
                    { id: 'srv-102', nombre: 'Esmaltado Semipermanente', fecha: '2026-09-02', estado: 'confirmado', nota: 'Francesa clásica' },
                    { id: 'srv-103', nombre: 'Pedicure Spa Profundo', fecha: '2026-09-21', estado: 'confirmado', nota: 'Flores blancas' },
                    { id: 'srv-104', nombre: 'Manicure Spa', fecha: '2026-10-10', estado: 'confirmado', nota: 'En el salón' },
                    { id: 'srv-105', nombre: 'Esmaltado Semipermanente', fecha: '2026-11-04', estado: 'confirmado', nota: 'A domicilio' }
                ]
            },
            {
                id: 'card-3104567890',
                nombre: 'Camila Torres',
                telefono: '310 456 7890',
                email: 'camila.torres@ejemplo.com',
                servicioFavorito: 'Extensiones Acrílicas',
                activa: true,
                descuentosRedimidos: 0,
                servicios: [
                    { id: 'srv-201', nombre: 'Extensiones Acrílicas', fecha: '2026-06-18', estado: 'confirmado', nota: 'Almendradas' },
                    { id: 'srv-202', nombre: 'Esmaltado Semipermanente', fecha: '2026-07-09', estado: 'confirmado', nota: 'Mantenimiento' },
                    { id: 'srv-203', nombre: 'Pedicure Spa Profundo', fecha: '2026-07-30', estado: 'confirmado', nota: 'En el salón' },
                    { id: 'srv-204', nombre: 'Nail Art Personalizado', fecha: '2026-08-22', estado: 'confirmado', nota: 'Relieve 3D' },
                    { id: 'srv-205', nombre: 'Esmaltado Semipermanente', fecha: '2026-09-15', estado: 'confirmado', nota: 'Baby boomer' },
                    { id: 'srv-206', nombre: 'Baño de Parafina', fecha: '2026-10-08', estado: 'confirmado', nota: 'Hidratación' },
                    { id: 'srv-207', nombre: 'Manicure Spa', fecha: '2026-11-01', estado: 'confirmado', nota: 'Lista para su 8vo servicio' }
                ]
            },
            {
                id: 'card-3209876543',
                nombre: 'Laura Gómez',
                telefono: '320 987 6543',
                email: '',
                servicioFavorito: 'Pedicure Spa Profundo',
                activa: true,
                descuentosRedimidos: 0,
                servicios: [
                    { id: 'srv-301', nombre: 'Pedicure Spa Profundo', fecha: '2026-09-29', estado: 'confirmado', nota: 'Sales marinas' },
                    { id: 'srv-302', nombre: 'Manicure Spa', fecha: '2026-10-19', estado: 'confirmado', nota: 'Natural' },
                    { id: 'srv-303', nombre: 'Esmaltado Semipermanente', fecha: '2026-11-05', estado: 'confirmado', nota: 'Ojo de gato' },
                    { id: 'srv-304', nombre: 'Nail Art Personalizado', fecha: '2026-11-24', estado: 'pendiente', nota: 'Cita agendada por confirmar' }
                ]
            }
        ];
    }

    function cargarTarjetas() {
        try {
            const bruto = localStorage.getItem(CLAVE_TARJETAS);
            if (!bruto) {
                const semilla = crearSemillaInicial();
                localStorage.setItem(CLAVE_TARJETAS, JSON.stringify(semilla));
                return semilla;
            }
            const parsed = JSON.parse(bruto);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return crearSemillaInicial();
        }
    }

    function guardarTarjetas(tarjetas) {
        try {
            localStorage.setItem(CLAVE_TARJETAS, JSON.stringify(tarjetas));
        } catch {
            // Almacenamiento no disponible
        }
    }

    function buscarTarjetaPorClienta(clienta) {
        if (!clienta) return null;
        const tarjetas = cargarTarjetas();
        const telNorm = normalizarTelefono(clienta.telefono || '');
        if (telNorm) {
            const porTel = tarjetas.find((t) => normalizarTelefono(t.telefono) === telNorm);
            if (porTel) return porTel;
        }
        const nombreNorm = (clienta.nombre || '').trim().toLowerCase();
        if (nombreNorm) {
            return tarjetas.find((t) => t.nombre.trim().toLowerCase() === nombreNorm) || null;
        }
        return null;
    }

    function obtenerOCrearTarjeta(datos) {
        const tarjetas = cargarTarjetas();
        const telNorm = normalizarTelefono(datos.telefono || '');
        const nombreLimpio = (datos.nombre || '').trim();
        let tarjeta = null;

        if (telNorm) {
            tarjeta = tarjetas.find((t) => normalizarTelefono(t.telefono) === telNorm);
        }
        if (!tarjeta && nombreLimpio) {
            tarjeta = tarjetas.find((t) => t.nombre.trim().toLowerCase() === nombreLimpio.toLowerCase());
        }

        if (tarjeta) {
            if (nombreLimpio) tarjeta.nombre = nombreLimpio;
            if (datos.telefono) tarjeta.telefono = datos.telefono.trim();
            if (datos.email !== undefined && datos.email !== '') tarjeta.email = datos.email.trim();
            if (datos.servicioFavorito) tarjeta.servicioFavorito = datos.servicioFavorito;
            guardarTarjetas(tarjetas);
            return tarjeta;
        }

        const nueva = {
            id: `card-${telNorm || Date.now()}`,
            nombre: nombreLimpio || 'Clienta Maoli',
            telefono: (datos.telefono || '').trim() || 'Sin teléfono',
            email: (datos.email || '').trim(),
            servicioFavorito: datos.servicioFavorito || '',
            activa: true,
            descuentosRedimidos: 0,
            servicios: []
        };
        tarjetas.unshift(nueva);
        guardarTarjetas(tarjetas);
        return nueva;
    }

    function registrarServicio({ telefono, nombre, servicio, fecha, estado, nota }) {
        const tarjetas = cargarTarjetas();
        const telNorm = normalizarTelefono(telefono || '');
        const nombreLimpio = (nombre || '').trim();

        let tarjeta = telNorm
            ? tarjetas.find((t) => normalizarTelefono(t.telefono) === telNorm)
            : tarjetas.find((t) => t.nombre.trim().toLowerCase() === nombreLimpio.toLowerCase());

        if (!tarjeta) {
            tarjeta = {
                id: `card-${telNorm || Date.now()}`,
                nombre: nombreLimpio || 'Clienta Maoli',
                telefono: (telefono || '').trim() || 'Sin teléfono',
                email: '',
                servicioFavorito: servicio || '',
                activa: true,
                descuentosRedimidos: 0,
                servicios: []
            };
            tarjetas.unshift(tarjeta);
        }

        const nuevoServicio = {
            id: `srv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            nombre: servicio || 'Servicio de spa',
            fecha: fecha || new Date().toISOString().split('T')[0],
            estado: estado === 'confirmado' ? 'confirmado' : 'pendiente',
            nota: (nota || '').trim()
        };

        tarjeta.servicios.push(nuevoServicio);
        guardarTarjetas(tarjetas);
        return { tarjeta, servicio: nuevoServicio };
    }

    function calcularProgreso(tarjeta) {
        const lista = Array.isArray(tarjeta && tarjeta.servicios) ? tarjeta.servicios : [];
        const confirmados = lista.filter((s) => s.estado === 'confirmado').length;
        const pendientes = lista.filter((s) => s.estado !== 'confirmado').length;
        const redimidos = Number(tarjeta && tarjeta.descuentosRedimidos) || 0;
        const enCiclo = Math.max(0, confirmados - redimidos * 8);
        const progresoVisual = Math.min(enCiclo, 8);
        const tieneDescuento30 = Boolean(tarjeta && tarjeta.activa !== false && enCiclo >= 7);
        const faltantes = Math.max(0, 7 - enCiclo);

        let mensajeEstado = '';
        if (!tarjeta || tarjeta.activa === false) {
            mensajeEstado = 'Tarjeta pausada. Comuníquese con el salón para activarla.';
        } else if (enCiclo >= 8) {
            mensajeEstado = 'Completó 8 servicios. Tiene 1 servicio GRATIS disponible para aplicar.';
        } else if (enCiclo === 7) {
            mensajeEstado = 'Ya completó 7 servicios. Su 8vo servicio es GRATIS.';
        } else {
            const verbo = faltantes === 1 ? 'falta' : 'faltan';
            const palabra = faltantes === 1 ? 'servicio' : 'servicios';
            mensajeEstado = `Lleva ${enCiclo} de 7 sellos. Le ${verbo} ${faltantes} ${palabra} para ganar su 8vo servicio GRATIS.`;
        }

        return {
            confirmados,
            pendientes,
            redimidos,
            enCiclo,
            progresoVisual,
            tieneDescuento30,
            faltantes,
            mensajeEstado
        };
    }

    function verificarPinAdmin(pinIngresado) {
        const guardado = localStorage.getItem(CLAVE_PIN_HASH) || PIN_POR_DEFECTO_HASH;
        return hashPin(String(pinIngresado || '').trim()) === guardado;
    }

    function cambiarPinAdmin(nuevoPin) {
        const limpio = String(nuevoPin || '').trim();
        if (limpio.length < 4) return false;
        try {
            localStorage.setItem(CLAVE_PIN_HASH, hashPin(limpio));
            return true;
        } catch {
            return false;
        }
    }

    window.MaoliFidelidad = {
        normalizarTelefono,
        cargarTarjetas,
        guardarTarjetas,
        buscarTarjetaPorClienta,
        obtenerOCrearTarjeta,
        registrarServicio,
        calcularProgreso,
        verificarPinAdmin,
        cambiarPinAdmin
    };
})();