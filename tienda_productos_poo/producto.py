"""
Proyecto colaborativo: Biblioteca de Productos - Maoli Nail Spa
Archivo: producto.py

Pilares de la POO aplicados en este archivo:
1. Abstracción: Producto es una clase abstracta (ABC) con métodos abstractos
   que todas las clases hijas deben implementar.
2. Encapsulamiento: Los atributos son privados (__) y se consultan o cambian
   solo con métodos get y set.
"""

from abc import ABC, abstractmethod


class Producto(ABC):
    def __init__(self, nombre, categoria, precio, stock, imagen):
        # Atributos privados (Encapsulamiento)
        self.__nombre = nombre
        self.__categoria = categoria
        self.__precio = precio
        self.__stock = stock
        self.__imagen = imagen

    # Métodos get para consultar los atributos privados
    def getNombre(self):
        return self.__nombre

    def getCategoria(self):
        return self.__categoria

    def getPrecio(self):
        return self.__precio

    def getStock(self):
        return self.__stock

    def getImagen(self):
        return self.__imagen

    # Método set para modificar el stock de forma segura
    def setStock(self, nuevo_stock):
        if nuevo_stock >= 0:
            self.__stock = nuevo_stock

    def descontar_stock(self):
        if self.__stock > 0:
            self.__stock = self.__stock - 1
            return True
        return False

    def precio_texto(self):
        return "$" + f"{self.__precio:,}".replace(",", ".")

    # Métodos abstractos (Abstracción y Polimorfismo en las hijas)
    @abstractmethod
    def mostrar_beneficio(self):
        pass

    @abstractmethod
    def modo_de_uso(self):
        pass

    @abstractmethod
    def detalle_propio(self):
        pass
