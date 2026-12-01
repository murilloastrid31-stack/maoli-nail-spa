# Tienda de productos - Maoli Nail Spa
# Archivo principal: tienda_maoli.py
# Inspirado en los ejercicios codigo.py (Kairos Gym) y Actividad2 POO (002.py y 004.py)
# Solo pueden ingresar usuarios registrados en la pagina principal de Maoli.

import os
import tkinter as tk
from PIL import Image, ImageTk, ImageOps
from productos import crear_lista, Mantequilla, Crema, Oleo, Base

# Colores de Maoli Nail Spa (paleta Mocha Mousse)
fondo = "#FCF8F6"
rosa = "#FADDE1"
mocha = "#A47864"
vino = "#8F4E56"
oscuro = "#4A2F27"
blanco = "#FFFFFF"

# Carpeta donde esta este archivo para encontrar las imagenes
carpeta = os.path.dirname(os.path.abspath(__file__))

# Usuarios registrados en la pagina principal (mismos numeros de js/fidelidad.js)
registrados = {
    "3142543018": "Mariana López",
    "3104567890": "Camila Torres",
    "3209876543": "Laura Gómez"
}

lista = crear_lista()
carrito = []
cliente = ""
celular = ""
actual = lista[0]


def cargar_foto(archivo, ancho, alto):
    ruta = os.path.join(carpeta, "imagenes", archivo)
    img = ImageOps.fit(Image.open(ruta), (ancho, alto))
    return ImageTk.PhotoImage(img)


# ---- VENTANA DE INGRESO (SOLO USUARIOS REGISTRADOS EN LA PAGINA PRINCIPAL) ----
def ingreso():
    ventana.withdraw()
    nueva = tk.Toplevel(ventana)
    nueva.title("Ingreso - Maoli Nail Spa")
    nueva.geometry("420x390")
    nueva.config(bg=fondo)
    nueva.protocol("WM_DELETE_WINDOW", ventana.destroy)

    foto_logo = cargar_foto("logo_maoli.png", 90, 90)
    lbl_logo = tk.Label(nueva, image=foto_logo, bg=fondo)
    lbl_logo.image = foto_logo
    lbl_logo.pack(pady=10)

    tk.Label(
        nueva,
        text="ACCESO CLIENTAS REGISTRADAS",
        font=("Arial", 14, "bold"),
        bg=fondo,
        fg=oscuro
    ).pack(pady=4)

    tk.Label(
        nueva,
        text="Ingrese el teléfono registrado en la página principal:",
        bg=fondo,
        fg=mocha
    ).pack(pady=4)

    entrada = tk.Entry(nueva, width=26, font=("Arial", 11))
    entrada.pack(pady=8)

    mensaje = tk.Label(nueva, text="", bg=fondo, fg="red", wraplength=340)
    mensaje.pack(pady=4)

    def validar():
        global cliente, celular
        tel = entrada.get().replace(" ", "").replace("-", "")

        if tel == "":
            mensaje.config(text="Escriba su número de teléfono.")
        elif tel in registrados:
            cliente = registrados[tel]
            celular = tel
            nueva.destroy()
            tienda()
        else:
            mensaje.config(
                text="Usuario no registrado.\nRegístrese primero en la página principal (Mi tarjeta) para entrar."
            )

    tk.Button(
        nueva,
        text="INGRESAR A LA TIENDA",
        command=validar,
        bg=vino,
        fg=blanco,
        font=("Arial", 10, "bold"),
        padx=14,
        pady=6
    ).pack(pady=10)

    tk.Label(
        nueva,
        text="Ejemplo registrado: 3104567890",
        bg=rosa,
        fg=oscuro,
        padx=10,
        pady=4,
        font=("Arial", 9)
    ).pack(pady=6)


# ---- VENTANA EXTRA: FICHA DEL PRODUCTO (ESTILO 004.py) ----
def ver_ficha(prod, actualizar_carrito):
    ficha = tk.Toplevel(ventana)
    ficha.title("Detalle - " + prod.get_nombre())
    ficha.geometry("360x470")
    ficha.config(bg=fondo)

    tk.Label(
        ficha,
        text=prod.get_nombre(),
        font=("Arial", 12, "bold"),
        bg=oscuro,
        fg=rosa,
        pady=10
    ).pack(fill="x")

    foto = cargar_foto(prod.get_imagen(), 160, 160)
    img_lbl = tk.Label(ficha, image=foto, bg=rosa, bd=2, relief="solid")
    img_lbl.image = foto
    img_lbl.pack(pady=10)

    # Polimorfismo: cada clase hija responde distinto a detalle, beneficio y uso
    datos = (
        "Categoría: " + prod.get_categoria()
        + "\nPrecio: " + prod.precio_bonito()
        + "\nDisponibles: " + str(prod.get_stock())
        + "\n\n" + prod.detalle()
        + "\n\nBeneficio: " + prod.beneficio()
        + "\nUso: " + prod.uso()
    )

    tk.Label(
        ficha,
        text=datos,
        bg=blanco,
        fg=oscuro,
        wraplength=310,
        justify="left",
        padx=10,
        pady=8,
        relief="solid",
        bd=1
    ).pack(padx=14, fill="x")

    aviso = tk.Label(ficha, text="", bg=fondo, fg="green")
    aviso.pack(pady=4)

    def sumar():
        if prod.get_stock() > 0:
            carrito.append(prod)
            actualizar_carrito()
            aviso.config(text="¡Agregado al carrito!", fg="green")
        else:
            aviso.config(text="Sin stock disponible.", fg="red")

    tk.Button(ficha, text="AGREGAR AL CARRITO", command=sumar, bg=vino, fg=blanco, width=22).pack(pady=4)
    tk.Button(ficha, text="CERRAR", command=ficha.destroy, bg=oscuro, fg=blanco, width=22).pack(pady=4)


# ---- VENTANA DE PAGO Y RESUMEN (ESTILO codigo.py) ----
def pago(actualizar_carrito, refrescar):
    nueva = tk.Toplevel(ventana)
    nueva.title("Confirmación de pedido")
    nueva.geometry("430x460")
    nueva.config(bg=fondo)

    tk.Label(
        nueva,
        text="RESUMEN DE PEDIDO",
        font=("Arial", 16, "bold"),
        bg=oscuro,
        fg=rosa,
        pady=12
    ).pack(fill="x")

    resumen = tk.Label(
        nueva,
        text="",
        bg=blanco,
        fg=oscuro,
        width=44,
        height=10,
        justify="left",
        relief="solid",
        bd=1
    )
    resumen.pack(pady=12)

    total_lbl = tk.Label(nueva, text="Total: $0", font=("Arial", 13, "bold"), bg=fondo, fg=vino)
    total_lbl.pack()

    resultado = tk.Label(nueva, text="Pedido pendiente", bg=fondo, fg=oscuro, font=("Arial", 10, "bold"))
    resultado.pack(pady=6)

    def pintar_resumen():
        if len(carrito) == 0:
            resumen.config(text="Nombre: " + cliente + "\nTeléfono: " + celular + "\n\nEl carrito está vacío.")
            total_lbl.config(text="Total: $0")
        else:
            texto_lista = "Nombre: " + cliente + "\nTeléfono: " + celular + "\n\nProductos:\n"
            suma = 0
            for item in carrito:
                texto_lista = texto_lista + "- " + item.get_nombre() + " (" + item.precio_bonito() + ")\n"
                suma = suma + item.get_precio()
            resumen.config(text=texto_lista)
            total_lbl.config(text="Total: $" + f"{suma:,}".replace(",", "."))

    def confirmar():
        if len(carrito) == 0:
            resultado.config(text="Agregue primero un producto.", fg="red")
            return
        for item in carrito:
            item.bajar_stock()
        carrito.clear()
        pintar_resumen()
        actualizar_carrito()
        refrescar()
        resultado.config(text="¡Pedido registrado correctamente!", fg="green")

    def limpiar():
        carrito.clear()
        pintar_resumen()
        actualizar_carrito()
        resultado.config(text="Carrito vaciado.", fg=mocha)

    pintar_resumen()

    tk.Button(nueva, text="REGISTRAR PEDIDO", command=confirmar, bg=vino, fg=blanco, width=22, pady=5).pack(pady=5)
    tk.Button(nueva, text="VACIAR CARRITO", command=limpiar, bg=rosa, fg=oscuro, width=22, pady=4).pack(pady=3)
    tk.Button(nueva, text="VOLVER A LA TIENDA", command=nueva.destroy, bg=oscuro, fg=blanco, width=22, pady=4).pack(pady=5)


# ---- VENTANA PRINCIPAL DE LA TIENDA (ESTILO 002.py + codigo.py) ----
def tienda():
    nueva = tk.Toplevel(ventana)
    nueva.title("Tienda Maoli Nail Spa")
    nueva.geometry("800x590")
    nueva.config(bg=fondo)
    nueva.protocol("WM_DELETE_WINDOW", ventana.destroy)

    # Encabezado con logo
    barra = tk.Frame(nueva, bg=oscuro, padx=14, pady=8)
    barra.pack(fill="x")

    logo_mini = cargar_foto("logo_maoli.png", 44, 44)
    lbl_logo = tk.Label(barra, image=logo_mini, bg=oscuro)
    lbl_logo.image = logo_mini
    lbl_logo.pack(side="left", padx=(0, 10))

    tk.Label(
        barra,
        text="MAOLI NAIL SPA  |  Tienda",
        font=("Arial", 14, "bold"),
        bg=oscuro,
        fg=blanco
    ).pack(side="left")

    lbl_carrito = tk.Label(
        barra,
        text="Carrito: 0",
        font=("Arial", 10, "bold"),
        bg=rosa,
        fg=oscuro,
        padx=10,
        pady=4
    )
    lbl_carrito.pack(side="right")

    tk.Label(
        nueva,
        text="Bienvenida, " + cliente + "  |  Elija una categoría y toque un producto",
        bg=rosa,
        fg=oscuro,
        font=("Arial", 10),
        pady=5
    ).pack(fill="x")

    # Barra de filtros
    barra_filtros = tk.Frame(nueva, bg=fondo, pady=8)
    barra_filtros.pack(fill="x")

    # Zona principal: catalogo a la izquierda y vista del producto a la derecha
    cuerpo = tk.Frame(nueva, bg=fondo, padx=14)
    cuerpo.pack(fill="both", expand=True)

    izq = tk.Frame(cuerpo, bg=fondo)
    izq.pack(side="left", fill="y", padx=(0, 12))

    der = tk.Frame(cuerpo, bg=blanco, relief="solid", bd=1, padx=16, pady=12)
    der.pack(side="right", fill="both", expand=True)

    titulo = tk.Label(der, text="", font=("Arial", 13, "bold"), bg=blanco, fg=oscuro)
    titulo.pack()

    sub = tk.Label(der, text="", font=("Arial", 10, "bold"), bg=rosa, fg=oscuro, padx=8, pady=3)
    sub.pack(pady=4)

    imagen = tk.Label(der, bg=blanco)
    imagen.pack(pady=6)

    texto = tk.Label(der, text="", bg=blanco, fg=oscuro, wraplength=370, justify="left")
    texto.pack(pady=6)

    aviso = tk.Label(der, text="", bg=blanco, fg="green", font=("Arial", 9, "bold"))
    aviso.pack()

    def actualizar_carrito():
        lbl_carrito.config(text="Carrito: " + str(len(carrito)))

    def mostrar(prod):
        global actual
        actual = prod
        titulo.config(text=prod.get_nombre())
        sub.config(text=prod.get_categoria() + " | " + prod.precio_bonito() + " | Stock: " + str(prod.get_stock()))

        foto = cargar_foto(prod.get_imagen(), 160, 160)
        imagen.config(image=foto)
        imagen.image = foto

        # Polimorfismo en accion
        texto.config(
            text=prod.detalle() + "\n\nBeneficio: " + prod.beneficio() + "\n\nModo de uso: " + prod.uso()
        )
        aviso.config(text="")

    def refrescar():
        mostrar(actual)

    def agregar():
        if actual.get_stock() > 0:
            carrito.append(actual)
            actualizar_carrito()
            aviso.config(text="¡Producto agregado al carrito!", fg="green")
        else:
            aviso.config(text="Producto agotado.", fg="red")

    fila_btn = tk.Frame(der, bg=blanco)
    fila_btn.pack(pady=8)

    tk.Button(fila_btn, text="Agregar al carrito", command=agregar, bg=vino, fg=blanco, font=("Arial", 9, "bold"), padx=10, pady=5).pack(side="left", padx=5)
    tk.Button(fila_btn, text="Ver ficha aparte", command=lambda: ver_ficha(actual, actualizar_carrito), bg=rosa, fg=oscuro, font=("Arial", 9, "bold"), padx=10, pady=5).pack(side="left", padx=5)

    def filtrar(opcion):
        for w in izq.winfo_children():
            w.destroy()

        visibles = []
        for prod in lista:
            if opcion == "Todos":
                visibles.append(prod)
            elif opcion == "Hidratación" and prod.get_categoria() == "Hidratación":
                visibles.append(prod)
            elif opcion == "Fortalecer" and prod.get_categoria() == "Fortalecer":
                visibles.append(prod)
            elif opcion == "Mantequillas" and isinstance(prod, Mantequilla):
                visibles.append(prod)
            elif opcion == "Cremas" and isinstance(prod, Crema):
                visibles.append(prod)
            elif opcion == "Óleos" and isinstance(prod, Oleo):
                visibles.append(prod)
            elif opcion == "Bases" and isinstance(prod, Base):
                visibles.append(prod)

        for prod in visibles:
            tk.Button(
                izq,
                text=prod.get_nombre() + " - " + prod.precio_bonito(),
                command=lambda p=prod: mostrar(p),
                bg=blanco,
                fg=oscuro,
                activebackground=rosa,
                width=35,
                anchor="w",
                padx=8,
                pady=5
            ).pack(pady=3)

        if len(visibles) > 0:
            mostrar(visibles[0])

    opciones = ["Todos", "Hidratación", "Fortalecer", "Mantequillas", "Cremas", "Óleos", "Bases"]
    for op in opciones:
        bg_op = oscuro if op in ["Todos", "Hidratación", "Fortalecer"] else mocha
        tk.Button(barra_filtros, text=op, command=lambda f=op: filtrar(f), bg=bg_op, fg=blanco, padx=8, pady=4).pack(side="left", padx=4)

    pie = tk.Frame(nueva, bg=fondo, pady=10)
    pie.pack(fill="x")

    tk.Button(pie, text="VER CARRITO Y PAGAR", command=lambda: pago(actualizar_carrito, refrescar), bg=vino, fg=blanco, font=("Arial", 10, "bold"), padx=14, pady=6).pack(side="left", padx=14)
    tk.Button(pie, text="FINALIZAR", command=ventana.destroy, bg=oscuro, fg=blanco, font=("Arial", 10, "bold"), padx=14, pady=6).pack(side="right", padx=14)

    filtrar("Todos")


# ---- VENTANA DE BIENVENIDA CON LOGO (ESTILO codigo.py) ----
ventana = tk.Tk()
ventana.title("Maoli Nail Spa - Tienda")
ventana.geometry("450x420")
ventana.config(bg=fondo)

logo_inicio = cargar_foto("logo_maoli.png", 130, 130)
lbl_logo_inicio = tk.Label(ventana, image=logo_inicio, bg=fondo)
lbl_logo_inicio.image = logo_inicio
lbl_logo_inicio.pack(pady=18)

tk.Label(
    ventana,
    text="Maoli Nail Spa",
    font=("Arial", 22, "bold"),
    bg=fondo,
    fg=oscuro
).pack()

tk.Label(
    ventana,
    text="Tienda de hidratación y bases fortalecedoras\nExclusiva para clientas registradas",
    bg=fondo,
    fg=mocha,
    font=("Arial", 10)
).pack(pady=10)

tk.Button(
    ventana,
    text="INICIAR",
    command=ingreso,
    bg=vino,
    fg=blanco,
    font=("Arial", 11, "bold"),
    padx=24,
    pady=8
).pack(pady=18)

ventana.mainloop()
