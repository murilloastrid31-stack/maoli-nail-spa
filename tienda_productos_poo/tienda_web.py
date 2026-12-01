# Puente sencillo en Python para ejecutar producto.py y productos.py dentro de tienda.html
# Aplica los 4 pilares de la POO: Abstraccion, Encapsulamiento, Herencia y Polimorfismo

from productos import crear_lista, Mantequilla, Crema, Oleo, Base

lista = crear_lista()
carrito = []


def convertir(prod, indice):
    # Usa los metodos encapsulados (get_...) y polimorficos (detalle, beneficio, uso)
    return {
        "indice": indice,
        "nombre": prod.get_nombre(),
        "categoria": prod.get_categoria(),
        "precio": prod.get_precio(),
        "precio_texto": prod.precio_bonito(),
        "stock": prod.get_stock(),
        "imagen": "tienda_productos_poo/imagenes/" + prod.get_imagen(),
        "detalle": prod.detalle(),
        "beneficio": prod.beneficio(),
        "uso": prod.uso(),
        "clase": type(prod).__name__
    }


def obtener_productos(filtro):
    resultado = []
    indice = 0
    for prod in lista:
        cumple = False
        if filtro == "Todos":
            cumple = True
        elif filtro == "Hidratación" and prod.get_categoria() == "Hidratación":
            cumple = True
        elif filtro == "Fortalecer" and prod.get_categoria() == "Fortalecer":
            cumple = True
        elif filtro == "Mantequilla" and isinstance(prod, Mantequilla):
            cumple = True
        elif filtro == "Crema" and isinstance(prod, Crema):
            cumple = True
        elif filtro == "Oleo" and isinstance(prod, Oleo):
            cumple = True
        elif filtro == "Base" and isinstance(prod, Base):
            cumple = True

        if cumple:
            resultado.append(convertir(prod, indice))
        indice = indice + 1
    return resultado


def obtener_uno(indice):
    return convertir(lista[indice], indice)


def agregar_producto(indice):
    prod = lista[indice]
    en_carrito = 0
    for item in carrito:
        if item == prod:
            en_carrito = en_carrito + 1

    if prod.get_stock() <= 0 or en_carrito >= prod.get_stock():
        return {
            "ok": False,
            "mensaje": "Ya agregó todas las unidades disponibles de " + prod.get_nombre() + "."
        }

    carrito.append(prod)
    return {
        "ok": True,
        "mensaje": "Agregado en Python: " + prod.get_nombre() + " (" + type(prod).__name__ + ")"
    }


def quitar_producto(posicion):
    if 0 <= posicion < len(carrito):
        carrito.pop(posicion)


def vaciar_todo():
    carrito.clear()


def obtener_carrito():
    items = []
    total = 0
    pos = 0
    for prod in carrito:
        items.append({
            "pos": pos,
            "nombre": prod.get_nombre(),
            "precio": prod.get_precio(),
            "precio_texto": prod.precio_bonito(),
            "clase": type(prod).__name__
        })
        total = total + prod.get_precio()
        pos = pos + 1

    return {
        "items": items,
        "cantidad": len(carrito),
        "total": total,
        "total_texto": "$" + f"{total:,}".replace(",", ".")
    }


def confirmar_compra():
    if len(carrito) == 0:
        return {"ok": False, "mensaje": "Agregue al menos un producto antes de confirmar."}

    total = 0
    for prod in carrito:
        prod.bajar_stock()
        total = total + prod.get_precio()

    carrito.clear()
    total_texto = "$" + f"{total:,}".replace(",", ".")
    return {
        "ok": True,
        "mensaje": "Pedido confirmado por " + total_texto + ". Puede recogerlo en el salón o pedir domicilio por WhatsApp."
    }
