# Biblioteca de productos - Maoli Nail Spa
# Archivo: producto.py
# Pilares aplicados: Abstracción y Encapsulamiento (estilo EJ/padre.py)

from abc import ABC, abstractmethod


class Producto(ABC):
    def __init__(self, nombre, categoria, precio, stock, imagen):
        # Atributos privados (encapsulamiento)
        self.__nombre = nombre
        self.__categoria = categoria
        self.__precio = precio
        self.__stock = stock
        self.__imagen = imagen

    # Metodos get para consultar los datos privados
    def get_nombre(self):
        return self.__nombre

    def get_categoria(self):
        return self.__categoria

    def get_precio(self):
        return self.__precio

    def get_stock(self):
        return self.__stock

    def get_imagen(self):
        return self.__imagen

    # Metodo set para cambiar el stock de forma segura
    def set_stock(self, nuevo_stock):
        if nuevo_stock >= 0:
            self.__stock = nuevo_stock

    def bajar_stock(self):
        if self.__stock > 0:
            self.__stock = self.__stock - 1
            return True
        return False

    def precio_bonito(self):
        return "$" + f"{self.__precio:,}".replace(",", ".")

    # Metodos abstractos (abstraccion y polimorfismo en las hijas)
    @abstractmethod
    def beneficio(self):
        pass

    @abstractmethod
    def uso(self):
        pass

    @abstractmethod
    def detalle(self):
        pass
