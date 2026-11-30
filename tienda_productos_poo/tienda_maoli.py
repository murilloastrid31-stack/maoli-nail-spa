"""
Proyecto colaborativo: Tienda de Productos - Maoli Nail Spa
Archivo principal: tienda_maoli.py

Usa los 4 pilares de la POO (desde producto.py y productos.py)
junto con interfaces gráficas en Tkinter e imágenes con PIL,
con la misma paleta Mocha Mousse y Blushing Bride de la página web.
"""

import os
import tkinter as tk
from PIL import Image, ImageTk

from productos import (
    crear_biblioteca,
    MantequillaCorporal,
    CremaHidratante,
    OleoHidratante,
    BaseFortalecedora
)

# Colores oficiales de Maoli Nail Spa (paleta Mocha Mousse)
COLOR_FONDO = "#FCF8F6"      # Crema suave
COLOR_ROSA = "#FADDE1"       # Blushing Bride
COLOR_MOCHA = "#A47864"      # Mocha Mousse
COLOR_BOTON = "#8F4E56"      # Dusty Rose oscuro
COLOR_OSCURO = "#4A2F27"     # Chocolate Fondant
COLOR_BLANCO = "#FFFFFF"

# Carpeta donde está guardado este archivo (para encontrar siempre las imágenes)
CARPETA_ACTUAL = os.path.dirname(os.path.abspath(__file__))

# Datos compartidos entre ventanas (igual que en el proyecto del gimnasio)
biblioteca = crear_biblioteca()
carrito = []
nombre_clienta = ""
telefono_clienta = ""
producto_actual = biblioteca[0]


# Función auxiliar para cargar una imagen y cambiar su tamaño
def cargar_foto(nombre_archivo, ancho, alto):
    ruta = os.path.join(CARPETA_ACTUAL, "imagenes", nombre_archivo)
    imagen_pil = Image.open(ruta).resize((ancho, alto))
    return ImageTk.PhotoImage(imagen_pil)


# ============================================================
# VENTANA 3: CARRITO Y CONFIRMACIÓN DE COMPRA
# ============================================================
def abrir_carrito(ventana_tienda, actualizar_contador, refrescar_vista):
    v_carrito = tk.Toplevel(ventana)
    v_carrito.title("Carrito de compras - Maoli Nail Spa")
    v_carrito.geometry("460x500")
    v_carrito.config(bg=COLOR_FONDO)

    tk.Label(
        v_carrito,
        text="RESUMEN DE SU PEDIDO",
        font=("Arial", 16, "bold"),
        bg=COLOR_OSCURO,
        fg=COLOR_ROSA,
        pady=12
    ).pack(fill="x")

    tk.Label(
        v_carrito,
        text="Clienta: " + nombre_clienta + "  |  Teléfono: " + telefono_clienta,
        font=("Arial", 10, "bold"),
        bg=COLOR_ROSA,
        fg=COLOR_OSCURO,
        pady=6
    ).pack(fill="x")

    resumen_texto = tk.Label(
        v_carrito,
        text="",
        font=("Arial", 10),
        bg=COLOR_BLANCO,
        fg=COLOR_OSCURO,
        justify="left",
        width=48,
        height=11,
        relief="solid",
        bd=1
    )
    resumen_texto.pack(pady=14, padx=16)

    etiqueta_total = tk.Label(
        v_carrito,
        text="Total a pagar: $0",
        font=("Arial", 13, "bold"),
        bg=COLOR_FONDO,
        fg=COLOR_BOTON
    )
    etiqueta_total.pack(pady=4)

    mensaje_estado = tk.Label(
        v_carrito,
        text="",
        font=("Arial", 10, "bold"),
        bg=COLOR_FONDO,
        fg=COLOR_OSCURO
    )
    mensaje_estado.pack(pady=6)

    def mostrar_lista():
        if len(carrito) == 0:
            resumen_texto.config(text="\nSu carrito está vacío.\nAgregue productos desde la tienda.")
            etiqueta_total.config(text="Total a pagar: $0")
        else:
            lineas = ""
            total = 0
            numero = 1
            for prod in carrito:
                lineas = lineas + str(numero) + ". " + prod.getNombre() + " - " + prod.precio_texto() + "\n"
                total = total + prod.getPrecio()
                numero = numero + 1
            resumen_texto.config(text=lineas)
            total_bonito = "$" + f"{total:,}".replace(",", ".")
            etiqueta_total.config(text="Total a pagar: " + total_bonito)

    def confirmar_pedido():
        if len(carrito) == 0:
            mensaje_estado.config(text="Primero agregue al menos un producto.", fg="red")
            return

        # Descontamos stock de cada producto usando su método encapsulado
        for prod in carrito:
            prod.descontar_stock()

        carrito.clear()
        mostrar_lista()
        actualizar_contador()
        refrescar_vista()
        mensaje_estado.config(text="¡Pedido confirmado correctamente! Gracias por comprar en Maoli.", fg="green")

    def vaciar_carrito():
        carrito.clear()
        mostrar_lista()
        actualizar_contador()
        mensaje_estado.config(text="Carrito vaciado.", fg=COLOR_MOCHA)

    mostrar_lista()

    tk.Button(
        v_carrito,
        text="CONFIRMAR PEDIDO",
        command=confirmar_pedido,
        bg=COLOR_BOTON,
        fg=COLOR_BLANCO,
        font=("Arial", 10, "bold"),
        width=24,
        pady=6
    ).pack(pady=6)

    tk.Button(
        v_carrito,
        text="VACIAR CARRITO",
        command=vaciar_carrito,
        bg=COLOR_ROSA,
        fg=COLOR_OSCURO,
        font=("Arial", 9, "bold"),
        width=24,
        pady=4
    ).pack(pady=4)

    tk.Button(
        v_carrito,
        text="VOLVER A LA TIENDA",
        command=v_carrito.destroy,
        bg=COLOR_OSCURO,
        fg=COLOR_BLANCO,
        font=("Arial", 9, "bold"),
        width=24,
        pady=4
    ).pack(pady=6)


# ============================================================
# VENTANA EXTRA: FICHA DETALLADA DEL PRODUCTO (ESTILO 004.py)
# ============================================================
def abrir_ficha_producto(prod, actualizar_contador, refrescar_vista):
    v_ficha = tk.Toplevel(ventana)
    v_ficha.title("Detalle - " + prod.getNombre())
    v_ficha.geometry("380x500")
    v_ficha.config(bg=COLOR_FONDO)

    tk.Label(
        v_ficha,
        text=prod.getNombre(),
        font=("Arial", 13, "bold"),
        bg=COLOR_OSCURO,
        fg=COLOR_ROSA,
        pady=10,
        wraplength=340
    ).pack(fill="x")

    foto = cargar_foto(prod.getImagen(), 170, 170)
    lbl_foto = tk.Label(v_ficha, image=foto, bg=COLOR_ROSA, bd=3, relief="solid")
    lbl_foto.image = foto
    lbl_foto.pack(pady=12)

    # Polimorfismo: llamamos los mismos métodos y cada clase hija responde distinto
    info = (
        "Categoría: " + prod.getCategoria() + "\n"
        + "Precio: " + prod.precio_texto() + "\n"
        + "Disponibles: " + str(prod.getStock()) + " unidades\n\n"
        + prod.detalle_propio() + "\n\n"
        + "Beneficio:\n" + prod.mostrar_beneficio() + "\n\n"
        + "Modo de uso:\n" + prod.modo_de_uso()
    )

    tk.Label(
        v_ficha,
        text=info,
        font=("Arial", 9),
        bg=COLOR_BLANCO,
        fg=COLOR_OSCURO,
        wraplength=320,
        justify="left",
        padx=12,
        pady=10,
        relief="solid",
        bd=1
    ).pack(padx=16, fill="x")

    aviso = tk.Label(v_ficha, text="", bg=COLOR_FONDO, fg="green", font=("Arial", 9, "bold"))
    aviso.pack(pady=6)

    def agregar_desde_ficha():
        if prod.getStock() > 0:
            carrito.append(prod)
            actualizar_contador()
            aviso.config(text="¡Producto agregado al carrito!", fg="green")
        else:
            aviso.config(text="Sin unidades disponibles por ahora.", fg="red")

    tk.Button(
        v_ficha,
        text="AGREGAR AL CARRITO",
        command=agregar_desde_ficha,
        bg=COLOR_BOTON,
        fg=COLOR_BLANCO,
        font=("Arial", 10, "bold"),
        width=22
    ).pack(pady=4)

    tk.Button(
        v_ficha,
        text="CERRAR",
        command=v_ficha.destroy,
        bg=COLOR_OSCURO,
        fg=COLOR_BLANCO,
        width=22
    ).pack(pady=4)


# ============================================================
# VENTANA 2: BIBLIOTECA / TIENDA PRINCIPAL DE PRODUCTOS
# ============================================================
def abrir_tienda():
    ventana.withdraw()

    v_tienda = tk.Toplevel(ventana)
    v_tienda.title("Maoli Nail Spa - Biblioteca de Productos")
    v_tienda.geometry("820x600")
    v_tienda.config(bg=COLOR_FONDO)
    v_tienda.protocol("WM_DELETE_WINDOW", ventana.destroy)

    # Barra superior
    barra = tk.Frame(v_tienda, bg=COLOR_OSCURO, pady=10, padx=16)
    barra.pack(fill="x")

    tk.Label(
        barra,
        text="MAOLI NAIL SPA  |  Tienda de Cuidado",
        font=("Arial", 14, "bold"),
        bg=COLOR_OSCURO,
        fg=COLOR_BLANCO
    ).pack(side="left")

    lbl_carrito = tk.Label(
        barra,
        text="Carrito: 0 productos",
        font=("Arial", 10, "bold"),
        bg=COLOR_ROSA,
        fg=COLOR_OSCURO,
        padx=10,
        pady=4
    )
    lbl_carrito.pack(side="right")

    # Saludo a la clienta
    tk.Label(
        v_tienda,
        text="Bienvenida, " + nombre_clienta + ". Elija una categoría o toque un producto para ver su ficha.",
        font=("Arial", 10),
        bg=COLOR_ROSA,
        fg=COLOR_OSCURO,
        pady=6
    ).pack(fill="x")

    # Botones de filtro por categoría y tipo de producto
    frame_filtros = tk.Frame(v_tienda, bg=COLOR_FONDO, pady=10)
    frame_filtros.pack(fill="x")

    # Cuerpo principal dividido en 2 columnas: catálogo izquierda + vista previa derecha
    cuerpo = tk.Frame(v_tienda, bg=COLOR_FONDO, padx=16)
    cuerpo.pack(fill="both", expand=True)

    col_izq = tk.Frame(cuerpo, bg=COLOR_FONDO, width=320)
    col_izq.pack(side="left", fill="y", padx=(0, 14))

    tk.Label(
        col_izq,
        text="Catálogo de productos",
        font=("Arial", 12, "bold"),
        bg=COLOR_FONDO,
        fg=COLOR_OSCURO
    ).pack(pady=(0, 8))

    contenedor_botones = tk.Frame(col_izq, bg=COLOR_FONDO)
    contenedor_botones.pack(fill="both", expand=True)

    # Columna derecha: tarjeta de vista previa del producto elegido
    col_der = tk.Frame(cuerpo, bg=COLOR_BLANCO, relief="solid", bd=1, padx=18, pady=14)
    col_der.pack(side="right", fill="both", expand=True)

    lbl_titulo_prod = tk.Label(
        col_der,
        text="",
        font=("Arial", 14, "bold"),
        bg=COLOR_BLANCO,
        fg=COLOR_OSCURO
    )
    lbl_titulo_prod.pack(pady=(0, 4))

    lbl_cat_precio = tk.Label(
        col_der,
        text="",
        font=("Arial", 11, "bold"),
        bg=COLOR_ROSA,
        fg=COLOR_OSCURO,
        padx=10,
        pady=4
    )
    lbl_cat_precio.pack(pady=4)

    lbl_imagen = tk.Label(col_der, bg=COLOR_BLANCO)
    lbl_imagen.pack(pady=8)

    lbl_info = tk.Label(
        col_der,
        text="",
        font=("Arial", 10),
        bg=COLOR_BLANCO,
        fg=COLOR_OSCURO,
        wraplength=390,
        justify="left"
    )
    lbl_info.pack(pady=6)

    lbl_aviso = tk.Label(
        col_der,
        text="",
        font=("Arial", 9, "bold"),
        bg=COLOR_BLANCO,
        fg="green"
    )
    lbl_aviso.pack(pady=4)

    def actualizar_contador():
        lbl_carrito.config(text="Carrito: " + str(len(carrito)) + " productos")

    def ver_producto(prod):
        global producto_actual
        producto_actual = prod

        lbl_titulo_prod.config(text=prod.getNombre())
        lbl_cat_precio.config(
            text=prod.getCategoria() + "  |  " + prod.precio_texto() + "  |  Stock: " + str(prod.getStock())
        )

        foto = cargar_foto(prod.getImagen(), 165, 165)
        lbl_imagen.config(image=foto)
        lbl_imagen.image = foto

        # Polimorfismo: cada tipo de producto responde distinto a los mismos métodos
        texto_completo = (
            prod.detalle_propio() + "\n\n"
            + "Beneficio: " + prod.mostrar_beneficio() + "\n\n"
            + "Modo de uso: " + prod.modo_de_uso()
        )
        lbl_info.config(text=texto_completo)
        lbl_aviso.config(text="")

    def refrescar_vista():
        ver_producto(producto_actual)

    def agregar_actual():
        if producto_actual.getStock() > 0:
            carrito.append(producto_actual)
            actualizar_contador()
            lbl_aviso.config(text="¡Agregado al carrito correctamente!", fg="green")
        else:
            lbl_aviso.config(text="No quedan unidades disponibles de este producto.", fg="red")

    # Botones de acción dentro de la tarjeta de producto
    frame_acciones_prod = tk.Frame(col_der, bg=COLOR_BLANCO)
    frame_acciones_prod.pack(pady=8)

    tk.Button(
        frame_acciones_prod,
        text="AGREGAR AL CARRITO",
        command=agregar_actual,
        bg=COLOR_BOTON,
        fg=COLOR_BLANCO,
        font=("Arial", 10, "bold"),
        padx=14,
        pady=6
    ).pack(side="left", padx=6)

    tk.Button(
        frame_acciones_prod,
        text="VER EN VENTANA APARTE",
        command=lambda: abrir_ficha_producto(producto_actual, actualizar_contador, refrescar_vista),
        bg=COLOR_ROSA,
        fg=COLOR_OSCURO,
        font=("Arial", 9, "bold"),
        padx=10,
        pady=6
    ).pack(side="left", padx=6)

    # Función para cargar los botones del catálogo según el filtro elegido
    def cargar_catalogo(filtro):
        for widget in contenedor_botones.winfo_children():
            widget.destroy()

        encontrados = []
        for prod in biblioteca:
            if filtro == "Todos":
                encontrados.append(prod)
            elif filtro == "Hidratación" and prod.getCategoria() == "Hidratación":
                encontrados.append(prod)
            elif filtro == "Fortalecer" and prod.getCategoria() == "Fortalecer":
                encontrados.append(prod)
            elif filtro == "Mantequillas" and isinstance(prod, MantequillaCorporal):
                encontrados.append(prod)
            elif filtro == "Cremas" and isinstance(prod, CremaHidratante):
                encontrados.append(prod)
            elif filtro == "Óleos" and isinstance(prod, OleoHidratante):
                encontrados.append(prod)
            elif filtro == "Bases" and isinstance(prod, BaseFortalecedora):
                encontrados.append(prod)

        for prod in encontrados:
            texto_btn = prod.getNombre() + "  (" + prod.precio_texto() + ")"
            tk.Button(
                contenedor_botones,
                text=texto_btn,
                command=lambda p=prod: ver_producto(p),
                bg=COLOR_BLANCO,
                fg=COLOR_OSCURO,
                activebackground=COLOR_ROSA,
                font=("Arial", 9, "bold"),
                width=36,
                anchor="w",
                padx=10,
                pady=6
            ).pack(pady=3)

        if len(encontrados) > 0:
            ver_producto(encontrados[0])

    # Botones de filtros
    filtros = ["Todos", "Hidratación", "Fortalecer", "Mantequillas", "Cremas", "Óleos", "Bases"]
    for nombre_filtro in filtros:
        color_bg = COLOR_OSCURO if nombre_filtro in ["Todos", "Hidratación", "Fortalecer"] else COLOR_MOCHA
        tk.Button(
            frame_filtros,
            text=nombre_filtro,
            command=lambda f=nombre_filtro: cargar_catalogo(f),
            bg=color_bg,
            fg=COLOR_BLANCO,
            font=("Arial", 9, "bold"),
            padx=10,
            pady=4
        ).pack(side="left", padx=4)

    # Barra inferior con botón de carrito y cerrar
    pie = tk.Frame(v_tienda, bg=COLOR_FONDO, pady=12)
    pie.pack(fill="x")

    tk.Button(
        pie,
        text="VER CARRITO Y CONFIRMAR PEDIDO",
        command=lambda: abrir_carrito(v_tienda, actualizar_contador, refrescar_vista),
        bg=COLOR_BOTON,
        fg=COLOR_BLANCO,
        font=("Arial", 10, "bold"),
        padx=18,
        pady=6
    ).pack(side="left", padx=16)

    tk.Button(
        pie,
        text="SALIR",
        command=ventana.destroy,
        bg=COLOR_OSCURO,
        fg=COLOR_BLANCO,
        font=("Arial", 10, "bold"),
        padx=18,
        pady=6
    ).pack(side="right", padx=16)

    # Cargar todos los productos al abrir
    cargar_catalogo("Todos")


# ============================================================
# VENTANA 1: BIENVENIDA Y REGISTRO DE CLIENTA
# ============================================================
ventana = tk.Tk()
ventana.title("Maoli Nail Spa - Tienda de Productos")
ventana.geometry("460x420")
ventana.config(bg=COLOR_FONDO)

tk.Label(
    ventana,
    text="MAOLI NAIL SPA",
    font=("Arial", 22, "bold"),
    bg=COLOR_OSCURO,
    fg=COLOR_ROSA,
    pady=18
).pack(fill="x")

tk.Label(
    ventana,
    text="Biblioteca y Tienda de Productos de Cuidado",
    font=("Arial", 11, "bold"),
    bg=COLOR_ROSA,
    fg=COLOR_OSCURO,
    pady=6
).pack(fill="x")

tk.Label(
    ventana,
    text="Para hidratación: Mantequillas, Cremas y Óleos\nPara fortalecer: Bases fortalecedoras",
    font=("Arial", 10),
    bg=COLOR_FONDO,
    fg=COLOR_MOCHA
).pack(pady=16)

tk.Label(ventana, text="Nombre de la clienta:", bg=COLOR_FONDO, fg=COLOR_OSCURO, font=("Arial", 10, "bold")).pack()
entrada_nombre = tk.Entry(ventana, width=30, font=("Arial", 10))
entrada_nombre.pack(pady=6)

tk.Label(ventana, text="Teléfono o WhatsApp:", bg=COLOR_FONDO, fg=COLOR_OSCURO, font=("Arial", 10, "bold")).pack()
entrada_telefono = tk.Entry(ventana, width=30, font=("Arial", 10))
entrada_telefono.pack(pady=6)

mensaje_inicio = tk.Label(ventana, text="", bg=COLOR_FONDO, fg="red", font=("Arial", 9, "bold"))
mensaje_inicio.pack(pady=4)


def ingresar():
    global nombre_clienta, telefono_clienta
    nombre_clienta = entrada_nombre.get()
    telefono_clienta = entrada_telefono.get()

    if nombre_clienta != "" and telefono_clienta != "":
        abrir_tienda()
    else:
        mensaje_inicio.config(text="Complete su nombre y teléfono para continuar.")


tk.Button(
    ventana,
    text="ENTRAR A LA TIENDA",
    command=ingresar,
    bg=COLOR_BOTON,
    fg=COLOR_BLANCO,
    font=("Arial", 11, "bold"),
    padx=20,
    pady=8
).pack(pady=14)

ventana.mainloop()
