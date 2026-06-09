from models.vehicle import Vehicle


class Bike(Vehicle):
    def __init__(self, vehicle_id, vehicle_number, brand, model, rent_per_day,
                 engine_capacity: int, status="Available"):
        super().__init__(vehicle_id, vehicle_number, brand, model, rent_per_day, status)
        self.__engine_capacity = engine_capacity

    @property
    def engine_capacity(self):
        return self.__engine_capacity

    def calculate_rent(self, days: int) -> float:
        if days <= 0:
            raise ValueError("Rental days must be positive.")
        base = self.rent_per_day * days
        if days >= 7:
            base *= 0.92  # 8% weekly discount
        return round(base, 2)

    def display_vehicle(self):
        super().display_vehicle()
        print(f"  Type           : Bike")
        print(f"  Engine (cc)    : {self.__engine_capacity}")
        print(f"{'='*50}")

    def to_dict(self):
        data = super().to_dict()
        data.update({"engine_capacity": self.__engine_capacity})
        return data

    @classmethod
    def from_dict(cls, data):
        return cls(
            vehicle_id=data["vehicle_id"],
            vehicle_number=data["vehicle_number"],
            brand=data["brand"],
            model=data["model"],
            rent_per_day=data["rent_per_day"],
            engine_capacity=data["engine_capacity"],
            status=data.get("status", "Available"),
        )
