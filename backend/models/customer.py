from models.person import Person


class Customer(Person):
    def __init__(self, person_id: str, name: str, mobile_number: str, address: str,
                 customer_id: str, driving_license_number: str):
        super().__init__(person_id, name, mobile_number, address)
        self.__customer_id = customer_id
        self.__driving_license_number = driving_license_number
        self.__rental_history = []

    @property
    def customer_id(self):
        return self.__customer_id

    @property
    def driving_license_number(self):
        return self.__driving_license_number

    @property
    def rental_history(self):
        return self.__rental_history

    def display_details(self):
        print(f"\n{'='*50}")
        print(f"  Customer ID      : {self.__customer_id}")
        print(f"  Name             : {self.name}")
        print(f"  Mobile           : {self.mobile_number}")
        print(f"  Address          : {self.address}")
        print(f"  License Number   : {self.__driving_license_number}")
        print(f"  Total Rentals    : {len(self.__rental_history)}")
        print(f"{'='*50}")

    def rent_vehicle(self, booking_id: str):
        self.__rental_history.append(booking_id)

    def return_vehicle(self, booking_id: str):
        pass

    def view_rental_history(self):
        if not self.__rental_history:
            print("  No rental history found.")
            return
        print(f"\n  Rental History for {self.name}:")
        for i, b_id in enumerate(self.__rental_history, 1):
            print(f"    {i}. Booking ID: {b_id}")

    def to_dict(self):
        base = super().to_dict()
        base.update({
            "customer_id": self.__customer_id,
            "driving_license_number": self.__driving_license_number,
            "rental_history": self.__rental_history,
        })
        return base

    @classmethod
    def from_dict(cls, data: dict):
        obj = cls(
            person_id=data["person_id"],
            name=data["name"],
            mobile_number=data["mobile_number"],
            address=data["address"],
            customer_id=data["customer_id"],
            driving_license_number=data["driving_license_number"],
        )
        obj._Customer__rental_history = data.get("rental_history", [])
        return obj

    def __str__(self):
        return f"Customer[{self.__customer_id}] - {self.name}"

    def __repr__(self):
        return f"Customer(customer_id={self.__customer_id!r}, name={self.name!r})"
