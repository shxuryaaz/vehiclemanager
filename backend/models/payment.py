from datetime import datetime
from utils.exceptions import InvalidPaymentAmountError


class Payment:
    def __init__(self, payment_id: str, booking_id: str, amount: float,
                 payment_mode: str, payment_date: str = None):
        self.__payment_id = payment_id
        self.__booking_id = booking_id
        self.__amount = amount
        self.__payment_mode = payment_mode
        self.__payment_date = payment_date or datetime.now().strftime("%Y-%m-%d")
        self.__status = "Pending"

    @property
    def payment_id(self):
        return self.__payment_id

    @property
    def booking_id(self):
        return self.__booking_id

    @property
    def amount(self):
        return self.__amount

    @property
    def payment_mode(self):
        return self.__payment_mode

    @property
    def payment_date(self):
        return self.__payment_date

    @property
    def status(self):
        return self.__status

    def process_payment(self):
        if self.__amount <= 0:
            raise InvalidPaymentAmountError("Payment amount must be greater than zero.")
        self.__status = "Completed"
        print(f"  Payment {self.__payment_id} of Rs.{self.__amount:.2f} processed via {self.__payment_mode}.")
        return True

    def refund_payment(self, refund_amount: float = None):
        amount = refund_amount or self.__amount
        self.__status = "Refunded"
        print(f"  Refund of Rs.{amount:.2f} processed for Payment {self.__payment_id}.")
        return amount

    def __str__(self):
        return (f"Payment[{self.__payment_id}] | Booking:{self.__booking_id} | "
                f"Rs.{self.__amount:.2f} | {self.__payment_mode} | {self.__status}")

    def __repr__(self):
        return f"Payment(id={self.__payment_id!r}, amount={self.__amount}, status={self.__status!r})"

    def to_dict(self):
        return {
            "payment_id": self.__payment_id,
            "booking_id": self.__booking_id,
            "amount": self.__amount,
            "payment_mode": self.__payment_mode,
            "payment_date": self.__payment_date,
            "status": self.__status,
        }

    @classmethod
    def from_dict(cls, data: dict):
        obj = cls(
            payment_id=data["payment_id"],
            booking_id=data["booking_id"],
            amount=data["amount"],
            payment_mode=data["payment_mode"],
            payment_date=data.get("payment_date"),
        )
        obj._Payment__status = data.get("status", "Pending")
        return obj
