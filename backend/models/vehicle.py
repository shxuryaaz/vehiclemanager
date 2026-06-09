from abc import ABC, abstractmethod

VEHICLE_CATEGORIES = {"Car", "Bike", "Bus"}
TAX_RATES = (0.18, 0.05)  # GST rate, service tax — fixed tuple


class Vehicle(ABC):
    def __init__(self, vehicle_id: str, vehicle_number: str, brand: str,
                 model: str, rent_per_day: float, status: str = "Available"):
        self.__vehicle_id = vehicle_id
        self.__vehicle_number = vehicle_number
        self.__brand = brand
        self.__model = model
        self.__rent_per_day = rent_per_day
        self.__status = status

    # --- properties ---
    @property
    def vehicle_id(self):
        return self.__vehicle_id

    @property
    def vehicle_number(self):
        return self.__vehicle_number

    @property
    def brand(self):
        return self.__brand

    @property
    def model(self):
        return self.__model

    @property
    def rent_per_day(self):
        return self.__rent_per_day

    @rent_per_day.setter
    def rent_per_day(self, value):
        self.__rent_per_day = value

    @property
    def status(self):
        return self.__status

    @status.setter
    def status(self, value):
        self.__status = value

    def display_vehicle(self):
        print(f"\n{'='*50}")
        print(f"  Vehicle ID     : {self.__vehicle_id}")
        print(f"  Number         : {self.__vehicle_number}")
        print(f"  Brand/Model    : {self.__brand} {self.__model}")
        print(f"  Rent/Day       : Rs. {self.__rent_per_day:.2f}")
        print(f"  Status         : {self.__status}")

    @abstractmethod
    def calculate_rent(self, days: int) -> float:
        pass

    @staticmethod
    def calculate_gst(amount: float) -> float:
        return round(amount * TAX_RATES[0], 2)

    @staticmethod
    def calculate_late_penalty(days_late: int, rent_per_day: float) -> float:
        return round(days_late * rent_per_day * 1.5, 2)

    def __str__(self):
        return f"{self.__class__.__name__}[{self.__vehicle_id}] {self.__brand} {self.__model} - Rs.{self.__rent_per_day}/day"

    def __repr__(self):
        return (f"{self.__class__.__name__}(vehicle_id={self.__vehicle_id!r}, "
                f"brand={self.__brand!r}, model={self.__model!r}, status={self.__status!r})")

    def to_dict(self):
        return {
            "type": self.__class__.__name__,
            "vehicle_id": self.__vehicle_id,
            "vehicle_number": self.__vehicle_number,
            "brand": self.__brand,
            "model": self.__model,
            "rent_per_day": self.__rent_per_day,
            "status": self.__status,
        }
