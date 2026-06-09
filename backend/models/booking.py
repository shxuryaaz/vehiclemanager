from datetime import datetime, date


class Booking:
    _total_bookings = 0

    def __init__(self, booking_id: str, customer, vehicle,
                 booking_date: str, return_date: str, booking_status: str = "Confirmed",
                 pickup_location: str = "", dropoff_location: str = ""):
        self.__booking_id = booking_id
        self.__customer = customer
        self.__vehicle = vehicle
        self.__booking_date = booking_date
        self.__return_date = return_date
        self.__booking_status = booking_status
        self.__pickup_location = pickup_location
        self.__dropoff_location = dropoff_location
        Booking._total_bookings += 1

    # --- properties ---
    @property
    def booking_id(self):
        return self.__booking_id

    @property
    def customer(self):
        return self.__customer

    @property
    def vehicle(self):
        return self.__vehicle

    @property
    def booking_date(self):
        return self.__booking_date

    @property
    def return_date(self):
        return self.__return_date

    @property
    def booking_status(self):
        return self.__booking_status

    @booking_status.setter
    def booking_status(self, value):
        self.__booking_status = value

    @property
    def customer_id(self):
        return self.__customer.customer_id

    @property
    def vehicle_id(self):
        return self.__vehicle.vehicle_id

    @property
    def pickup_location(self):
        return self.__pickup_location

    @property
    def dropoff_location(self):
        return self.__dropoff_location

    def rental_days(self) -> int:
        fmt = "%Y-%m-%d"
        d1 = datetime.strptime(self.__booking_date, fmt).date()
        d2 = datetime.strptime(self.__return_date, fmt).date()
        return max((d2 - d1).days, 1)

    def create_booking(self):
        self.__vehicle.status = "Rented"
        self.__customer.rent_vehicle(self.__booking_id)
        print(f"  Booking {self.__booking_id} created successfully.")

    def modify_booking(self, new_return_date: str):
        self.__return_date = new_return_date
        print(f"  Booking {self.__booking_id} updated — new return date: {new_return_date}")

    def cancel_booking(self):
        self.__booking_status = "Cancelled"
        self.__vehicle.status = "Available"
        print(f"  Booking {self.__booking_id} cancelled.")

    @classmethod
    def total_bookings(cls):
        return cls._total_bookings

    @classmethod
    def get_rental_statistics(cls, bookings: list) -> dict:
        active = [b for b in bookings if b.booking_status == "Confirmed"]
        cancelled = [b for b in bookings if b.booking_status == "Cancelled"]
        completed = [b for b in bookings if b.booking_status in ("Completed", "Returned")]
        return {
            "total": len(bookings),
            "active": len(active),
            "cancelled": len(cancelled),
            "completed": len(completed),
        }

    def __str__(self):
        return (f"Booking[{self.__booking_id}] | {self.__customer.name} | "
                f"{self.__vehicle.brand} {self.__vehicle.model} | "
                f"{self.__booking_date} -> {self.__return_date} | {self.__booking_status}")

    def __repr__(self):
        return f"Booking(id={self.__booking_id!r}, status={self.__booking_status!r})"

    def __len__(self):
        return Booking._total_bookings

    def to_dict(self):
        return {
            "booking_id": self.__booking_id,
            "customer_id": self.__customer.customer_id,
            "vehicle_id": self.__vehicle.vehicle_id,
            "booking_date": self.__booking_date,
            "return_date": self.__return_date,
            "booking_status": self.__booking_status,
            "pickup_location": self.__pickup_location,
            "dropoff_location": self.__dropoff_location,
        }
