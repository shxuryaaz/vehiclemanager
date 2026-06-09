from models.vehicle import Vehicle


class Bus(Vehicle):
    def __init__(self, vehicle_id, vehicle_number, brand, model, rent_per_day,
                 passenger_capacity: int, status="Available"):
        super().__init__(vehicle_id, vehicle_number, brand, model, rent_per_day, status)
        self.__passenger_capacity = passenger_capacity

    @property
    def passenger_capacity(self):
        return self.__passenger_capacity

    def calculate_rent(self, days: int) -> float:
        if days <= 0:
            raise ValueError("Rental days must be positive.")
        base = self.rent_per_day * days
        if days >= 3:
            base *= 0.85  # 15% discount for 3+ day bus rentals
        return round(base, 2)

    def display_vehicle(self):
        super().display_vehicle()
        print(f"  Type           : Bus")
        print(f"  Passenger Cap  : {self.__passenger_capacity}")
        print(f"{'='*50}")

    def to_dict(self):
        data = super().to_dict()
        data.update({"passenger_capacity": self.__passenger_capacity})
        return data

    @classmethod
    def from_dict(cls, data):
        return cls(
            vehicle_id=data["vehicle_id"],
            vehicle_number=data["vehicle_number"],
            brand=data["brand"],
            model=data["model"],
            rent_per_day=data["rent_per_day"],
            passenger_capacity=data["passenger_capacity"],
            status=data.get("status", "Available"),
        )
