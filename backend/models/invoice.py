from models.vehicle import Vehicle


GST_RATE = 0.18


class Invoice:
    def __init__(self, invoice_id: str, booking, rental_amount: float,
                 security_deposit: float = 0.0, damage_charge: float = 0.0,
                 late_penalty: float = 0.0):
        self.__invoice_id = invoice_id
        self.__booking = booking
        self.__rental_amount = rental_amount
        self.__security_deposit = security_deposit
        self.__damage_charge = damage_charge
        self.__late_penalty = late_penalty
        self.__gst_amount = round(rental_amount * GST_RATE, 2)
        self.__total_amount = round(
            rental_amount + self.__gst_amount + damage_charge + late_penalty, 2
        )

    @property
    def invoice_id(self):
        return self.__invoice_id

    @property
    def total_amount(self):
        return self.__total_amount

    @property
    def gst_amount(self):
        return self.__gst_amount

    def generate_invoice(self):
        print(f"\n{'='*55}")
        print(f"  INVOICE - {self.__invoice_id}")
        print(f"{'='*55}")
        print(f"  Booking ID     : {self.__booking.booking_id}")
        print(f"  Customer       : {self.__booking.customer.name}")
        print(f"  Vehicle        : {self.__booking.vehicle.brand} {self.__booking.vehicle.model}")
        print(f"  Duration       : {self.__booking.rental_days()} days")
        print(f"  Rental Amount  : Rs. {self.__rental_amount:.2f}")
        print(f"  GST (18%)      : Rs. {self.__gst_amount:.2f}")
        if self.__late_penalty:
            print(f"  Late Penalty   : Rs. {self.__late_penalty:.2f}")
        if self.__damage_charge:
            print(f"  Damage Charge  : Rs. {self.__damage_charge:.2f}")
        print(f"  Security Dep.  : Rs. {self.__security_deposit:.2f}")
        print(f"  {'─'*45}")
        print(f"  TOTAL          : Rs. {self.__total_amount:.2f}")
        print(f"{'='*55}")
        return self.__total_amount

    def print_invoice(self):
        self.generate_invoice()

    def __str__(self):
        return f"Invoice[{self.__invoice_id}] | Booking:{self.__booking.booking_id} | Total: Rs.{self.__total_amount:.2f}"

    def __repr__(self):
        return f"Invoice(id={self.__invoice_id!r}, total={self.__total_amount})"

    def to_dict(self):
        return {
            "invoice_id": self.__invoice_id,
            "booking_id": self.__booking.booking_id,
            "rental_amount": self.__rental_amount,
            "gst_amount": self.__gst_amount,
            "security_deposit": self.__security_deposit,
            "damage_charge": self.__damage_charge,
            "late_penalty": self.__late_penalty,
            "total_amount": self.__total_amount,
        }
