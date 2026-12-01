# Biblioteca de productos - Maoli Nail Spa
# Archivo: productos.py
# Pilares aplicados: Herencia y Polimorfismo (estilo EJ/hijas.py)

from producto import Producto


# ---- PARA HIDRATACION ----

class Mantequilla(Producto):
    def __init__(self, nombre, precio, stock, imagen, aroma, peso):
        super().__init__(nombre, "Hidratación", precio, stock, imagen)
        self.__aroma = aroma
        self.__peso = peso

    def get_aroma(self):
        return self.__aroma

    def get_peso(self):
        return self.__peso

    def beneficio(self):
        return "Nutre la piel seca de manos y piernas con textura cremosa."

    def uso(self):
        return "Aplicar después del baño con un masaje suave."

    def detalle(self):
        return "Mantequilla corporal | Aroma: " + self.__aroma + " | Peso: " + self.__peso


class Crema(Producto):
    def __init__(self, nombre, precio, stock, imagen, piel, contenido):
        super().__init__(nombre, "Hidratación", precio, stock, imagen)
        self.__piel = piel
        self.__contenido = contenido

    def get_piel(self):
        return self.__piel

    def get_contenido(self):
        return self.__contenido

    def beneficio(self):
        return "Hidrata a diario sin dejar sensación grasosa en las manos."

    def uso(self):
        return "Aplicar en manos y pies después de lavarse."

    def detalle(self):
        return "Crema hidratante | Piel: " + self.__piel + " | Envase: " + self.__contenido


class Oleo(Producto):
    def __init__(self, nombre, precio, stock, imagen, aceite, ml):
        super().__init__(nombre, "Hidratación", precio, stock, imagen)
        self.__aceite = aceite
        self.__ml = ml

    def get_aceite(self):
        return self.__aceite

    def get_ml(self):
        return self.__ml

    def beneficio(self):
        return "Suaviza cutículas secas, da brillo y evita pellejitos."

    def uso(self):
        return "Poner una gota en cada cutícula antes de dormir."

    def detalle(self):
        return "Óleo hidratante | Base: " + self.__aceite + " | Envase: " + self.__ml


# ---- PARA FORTALECER ----

class Base(Producto):
    def __init__(self, nombre, precio, stock, imagen, activo, acabado):
        super().__init__(nombre, "Fortalecer", precio, stock, imagen)
        self.__activo = activo
        self.__acabado = acabado

    def get_activo(self):
        return self.__activo

    def get_acabado(self):
        return self.__acabado

    def beneficio(self):
        return "Endurece uñas débiles o en capas para que crezcan fuertes."

    def uso(self):
        return "Aplicar una capa fina sobre la uña limpia antes del esmalte."

    def detalle(self):
        return "Base fortalecedora | Activo: " + self.__activo + " | Acabado: " + self.__acabado


# Lista con los productos de la biblioteca de Maoli Nail Spa
def crear_lista():
    lista = [
        Mantequilla("Mantequilla Vainilla y Karité", 38000, 10, "mantequilla_vainilla.jpg", "Vainilla", "200 g"),
        Mantequilla("Mantequilla Frutos Rojos", 40000, 8, "mantequilla_frutos.jpg", "Frutos rojos", "200 g"),
        Crema("Crema de Rosas y Avena", 28000, 12, "crema_rosas.jpg", "Piel seca", "150 ml"),
        Crema("Crema de Coco y Aloe", 26000, 15, "crema_coco.jpg", "Todo tipo", "150 ml"),
        Oleo("Óleo de Almendras y Vitamina E", 24000, 14, "oleo_almendras.jpg", "Almendras", "30 ml"),
        Oleo("Óleo de Jojoba Cutículas", 26000, 10, "oleo_jojoba.jpg", "Jojoba", "15 ml"),
        Base("Base de Biotina y Calcio", 22000, 16, "base_biotina.jpg", "Biotina y calcio", "Brillo natural"),
        Base("Base de Ajo y Queratina", 25000, 11, "base_queratina.jpg", "Ajo y queratina", "Transparente")
    ]
    return lista
