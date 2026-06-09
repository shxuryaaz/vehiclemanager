from abc import ABC, abstractmethod


class Person(ABC):
    def __init__(self, person_id: str, name: str, mobile_number: str, address: str):
        self.__person_id = person_id
        self.__name = name
        self.__mobile_number = mobile_number
        self.__address = address

    # --- getters ---
    @property
    def person_id(self):
        return self.__person_id

    @property
    def name(self):
        return self.__name

    @property
    def mobile_number(self):
        return self.__mobile_number

    @property
    def address(self):
        return self.__address

    # --- setters ---
    @name.setter
    def name(self, value):
        self.__name = value

    @mobile_number.setter
    def mobile_number(self, value):
        self.__mobile_number = value

    @address.setter
    def address(self, value):
        self.__address = value

    @abstractmethod
    def display_details(self):
        pass

    def update_details(self, name=None, mobile_number=None, address=None):
        if name:
            self.__name = name
        if mobile_number:
            self.__mobile_number = mobile_number
        if address:
            self.__address = address

    def __str__(self):
        return f"{self.__class__.__name__}[{self.__person_id}] - {self.__name}"

    def __repr__(self):
        return (f"{self.__class__.__name__}(person_id={self.__person_id!r}, "
                f"name={self.__name!r}, mobile={self.__mobile_number!r})")

    def to_dict(self):
        return {
            "person_id": self.__person_id,
            "name": self.__name,
            "mobile_number": self.__mobile_number,
            "address": self.__address,
        }
