"""
Proyecto colaborativo: Biblioteca de Productos - Maoli Nail Spa
Archivo: productos.py

Pilares de la POO aplicados en este archivo:
3. Herencia: Las 4 clases hijas heredan de la clase padre Producto usando super().
4. Polimorfismo: Cada clase hija implementa mostrar_beneficio(), modo_de_uso()
   y detalle_propio() con un resultado diferente según el tipo de producto.
"""

from producto import Producto


# ---- CATEGORÍA: HIDRATACIÓN ----

class MantequillaCorporal(Producto):
    def __init__(self, nombre, precio, stock, imagen, aroma, peso):
        super().__init__(nombre, "Hidratación", precio, stock, imagen)
        self.__aroma = aroma
        self.__peso = peso

    def getAroma(self):
        return self.__aroma

    def getPeso(self):
        return self.__peso

    def mostrar_beneficio(self):
        return "Nutre profundamente la piel seca de manos, brazos y piernas con textura cremosa."

    def modo_de_uso(self):
        return "Aplicar después de la ducha con masaje suave hasta que se absorba."

    def detalle_propio(self):
        return "Tipo: Mantequilla corporal | Aroma: " + self.__aroma + " | Contenido: " + self.__peso


class CremaHidratante(Producto):
    def __init__(self, nombre, precio, stock, imagen, tipo_piel, contenido):
        super().__init__(nombre, "Hidratación", precio, stock, imagen)
        self.__tipo_piel = tipo_piel
        self.__contenido = contenido

    def getTipoPiel(self):
        return self.__tipo_piel

    def getContenido(self):
        return self.__contenido

    def mostrar_beneficio(self):
        return "Hidrata a diario sin dejar sensación grasosa y deja las manos suaves."

    def modo_de_uso(self):
        return "Aplicar en manos y pies varias veces al día, sobre todo después de lavarse."

    def detalle_propio(self):
        return "Tipo: Crema hidratante | Piel: " + self.__tipo_piel + " | Contenido: " + self.__contenido


class OleoHidratante(Producto):
    def __init__(self, nombre, precio, stock, imagen, aceite_principal, ml):
        super().__init__(nombre, "Hidratación", precio, stock, imagen)
        self.__aceite_principal = aceite_principal
        self.__ml = ml

    def getAceitePrincipal(self):
        return self.__aceite_principal

    def getMl(self):
        return self.__ml

    def mostrar_beneficio(self):
        return "Suaviza cutículas resecas, aporta brillo natural y evita los pellejitos."

    def modo_de_uso(self):
        return "Poner una gota en cada cutícula antes de dormir y masajear suavemente."

    def detalle_propio(self):
        return "Tipo: Óleo hidratante | Base: " + self.__aceite_principal + " | Envase: " + self.__ml


# ---- CATEGORÍA: FORTALECER ----

class BaseFortalecedora(Producto):
    def __init__(self, nombre, precio, stock, imagen, componente, acabado):
        super().__init__(nombre, "Fortalecer", precio, stock, imagen)
        self.__componente = componente
        self.__acabado = acabado

    def getComponente(self):
        return self.__componente

    def getAcabado(self):
        return self.__acabado

    def mostrar_beneficio(self):
        return "Endurece uñas débiles o en capas y ayuda a que crezcan más resistentes."

    def modo_de_uso(self):
        return "Aplicar una capa fina sobre la uña limpia antes del esmalte o dos veces por semana."

    def detalle_propio(self):
        return "Tipo: Base fortalecedora | Activo: " + self.__componente + " | Acabado: " + self.__acabado


# Función que crea la biblioteca inicial de productos de Maoli Nail Spa
def crear_biblioteca():
    lista_productos = [
        # Para hidratación: Mantequillas corporales
        MantequillaCorporal(
            "Mantequilla Vainilla y Karité",
            38000,
            10,
            "mantequilla.jpg",
            "Vainilla suave",
            "200 g"
        ),
        MantequillaCorporal(
            "Mantequilla Frutos Rojos",
            40000,
            8,
            "mantequilla.jpg",
            "Frutos rojos",
            "200 g"
        ),
        # Para hidratación: Cremas hidratantes
        CremaHidratante(
            "Crema de Rosas y Avena",
            28000,
            12,
            "crema.jpg",
            "Piel seca y sensible",
            "150 ml"
        ),
        CremaHidratante(
            "Crema de Coco y Aloe Vera",
            26000,
            15,
            "crema.jpg",
            "Todo tipo de piel",
            "150 ml"
        ),
        # Para hidratación: Óleos hidratantes
        OleoHidratante(
            "Óleo de Almendras y Vitamina E",
            24000,
            14,
            "oleo.jpg",
            "Almendras dulces",
            "30 ml"
        ),
        OleoHidratante(
            "Óleo de Jojoba para Cutículas",
            26000,
            10,
            "oleo.jpg",
            "Aceite de jojoba",
            "15 ml"
        ),
        # Para fortalecer: Bases fortalecedoras
        BaseFortalecedora(
            "Base de Biotina y Calcio",
            22000,
            16,
            "base.jpg",
            "Biotina y calcio",
            "Brillo natural"
        ),
        BaseFortalecedora(
            "Base de Ajo y Queratina",
            25000,
            11,
            "base.jpg",
            "Extracto de ajo y queratina",
            "Transparente"
        )
    ]
    return lista_productos
