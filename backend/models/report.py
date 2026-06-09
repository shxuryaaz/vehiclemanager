import csv
import os
from datetime import datetime


class Report:
    def __init__(self, report_id: str, report_type: str, generated_date: str = None):
        self.__report_id = report_id
        self.__report_type = report_type
        self.__generated_date = generated_date or datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.__data = []

    @property
    def report_id(self):
        return self.__report_id

    @property
    def report_type(self):
        return self.__report_type

    @property
    def generated_date(self):
        return self.__generated_date

    def generate_report(self, data: list):
        self.__data = data
        print(f"\n  Report [{self.__report_id}] - {self.__report_type}")
        print(f"  Generated: {self.__generated_date}")
        print(f"  Records  : {len(data)}")
        for item in data:
            print(f"    {item}")
        return data

    def export_report(self, filename: str, headers: list):
        os.makedirs("backend/reports", exist_ok=True)
        filepath = f"backend/reports/{filename}"
        with open(filepath, "w", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=headers)
            writer.writeheader()
            for row in self.__data:
                writer.writerow(row)
        print(f"  Report exported to {filepath}")
        return filepath

    def rental_report_generator(self, bookings):
        for booking in bookings:
            yield {
                "booking_id": booking.booking_id,
                "customer": booking.customer.name,
                "vehicle": f"{booking.vehicle.brand} {booking.vehicle.model}",
                "booking_date": booking.booking_date,
                "return_date": booking.return_date,
                "status": booking.booking_status,
                "days": booking.rental_days(),
            }

    def __str__(self):
        return f"Report[{self.__report_id}] - {self.__report_type} | {self.__generated_date}"

    def __repr__(self):
        return f"Report(id={self.__report_id!r}, type={self.__report_type!r})"

    def to_dict(self):
        return {
            "report_id": self.__report_id,
            "report_type": self.__report_type,
            "generated_date": self.__generated_date,
        }
