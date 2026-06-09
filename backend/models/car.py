from models.vehicle import Vehicle


class Car(Vehicle):
    def __init__(self, vehicle_id, vehicle_number, brand, model, rent_per_day,
                 fuel_type: str, seating_capacity: int, status="Available"):
        super().__init__(vehicle_id, vehicle_number, brand, model, rent_per_day, status)
        self.__fuel_type = fuel_type
        self.__seating_capacity = seating_capacity

    @property
    def fuel_type(self):
        return self.__fuel_type

    @property
    def seating_capacity(self):
        return self.__seating_capacity

    def calculate_rent(self, days: int) -> float:
        if days <= 0:
            raise ValueError("Rental days must be positive.")
        base = self.rent_per_day * days
        if days >= 7:
            base *= 0.90  # 10% weekly discount
        return round(base, 2)

    def display_vehicle(self):
        super().display_vehicle()
        print(f"  Type           : Car")
        print(f"  Fuel Type      : {self.__fuel_type}")
        print(f"  Seating        : {self.__seating_capacity}")
        print(f"{'='*50}")

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "fuel_type": self.__fuel_type,
            "seating_capacity": self.__seating_capacity,
        })
        return data

    @classmethod
    def from_dict(cls, data):
        return cls(
            vehicle_id=data["vehicle_id"],
            vehicle_number=data["vehicle_number"],
            brand=data["brand"],
            model=data["model"],
            rent_per_day=data["rent_per_day"],
            fuel_type=data["fuel_type"],
            seating_capacity=data["seating_capacity"],
            status=data.get("status", "Available"),
        )
