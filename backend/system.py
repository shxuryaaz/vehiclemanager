import json
import os
import random
from datetime import datetime

from models.customer import Customer
from models.employee import Employee
from models.car import Car
from models.bike import Bike
from models.bus import Bus
from models.booking import Booking
from models.payment import Payment
from models.invoice import Invoice
from models.maintenance import Maintenance
from models.report import Report
from models.vehicle import VEHICLE_CATEGORIES
from utils.exceptions import (
    InvalidCustomerIDError, InvalidVehicleIDError,
    VehicleNotAvailableError, InvalidRentalPeriodError,
    InvalidPaymentAmountError,
)
from utils.decorators import log_booking, log_payment, log_return, log_report

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")


def _ensure_data_dir():
    os.makedirs(DATA_DIR, exist_ok=True)


def _next_id(prefix: str, collection: list, id_field: str) -> str:
    nums = [int(getattr(x, id_field)[len(prefix):]) for x in collection
            if getattr(x, id_field).startswith(prefix)]
    return f"{prefix}{(max(nums) + 1) if nums else 1:03d}"


class VehicleRentalManagementSystem:
    def __init__(self):
        self.customers: list = []
        self.vehicles: list = []
        self.bookings: list = []
        self.payments: dict = {}
        self.invoices: list = []
        self.maintenance_records: list = []
        self._vehicle_categories: set = VEHICLE_CATEGORIES.copy()

    # ------------------------------------------------------------------ #
    #  SEARCH helpers (recursive)                                          #
    # ------------------------------------------------------------------ #
    def _search_customer_recursive(self, lst, customer_id, idx=0):
        if idx >= len(lst):
            return None
        if lst[idx].customer_id == customer_id:
            return lst[idx]
        return self._search_customer_recursive(lst, customer_id, idx + 1)

    def _search_vehicle_recursive(self, lst, vehicle_id, idx=0):
        if idx >= len(lst):
            return None
        if lst[idx].vehicle_id == vehicle_id:
            return lst[idx]
        return self._search_vehicle_recursive(lst, vehicle_id, idx + 1)

    # ------------------------------------------------------------------ #
    #  1. CUSTOMER MANAGEMENT                                              #
    # ------------------------------------------------------------------ #
    def register_customer(self, name, mobile, address, license_no):
        cid = _next_id("C", self.customers, "customer_id")
        pid = _next_id("P", self.customers, "person_id")
        c = Customer(person_id=pid, name=name, mobile_number=mobile,
                     address=address, customer_id=cid,
                     driving_license_number=license_no)
        self.customers.append(c)
        print(f"  Customer registered: {c}")
        return c

    def update_customer(self, customer_id, name=None, mobile=None, address=None):
        c = self._search_customer_recursive(self.customers, customer_id)
        if not c:
            raise InvalidCustomerIDError(f"Customer '{customer_id}' not found.")
        c.update_details(name=name, mobile_number=mobile, address=address)
        print(f"  Customer {customer_id} updated.")

    def search_customer(self, customer_id):
        c = self._search_customer_recursive(self.customers, customer_id)
        if not c:
            raise InvalidCustomerIDError(f"Customer '{customer_id}' not found.")
        return c

    def list_customers(self):
        if not self.customers:
            print("  No customers registered.")
            return
        sorted_c = sorted(self.customers,
                          key=lambda x: len(x.rental_history), reverse=True)
        for c in sorted_c:
            print(f"  {c} | Rentals: {len(c.rental_history)}")

    # ------------------------------------------------------------------ #
    #  2. VEHICLE MANAGEMENT                                               #
    # ------------------------------------------------------------------ #
    def add_vehicle(self, v_type, vehicle_number, brand, model, rent_per_day, **kwargs):
        vid = _next_id("V", self.vehicles, "vehicle_id")
        v_type = v_type.lower()
        if v_type == "car":
            v = Car(vid, vehicle_number, brand, model, rent_per_day,
                    fuel_type=kwargs.get("fuel_type", "Petrol"),
                    seating_capacity=kwargs.get("seating_capacity", 5))
        elif v_type == "bike":
            v = Bike(vid, vehicle_number, brand, model, rent_per_day,
                     engine_capacity=kwargs.get("engine_capacity", 150))
        elif v_type == "bus":
            v = Bus(vid, vehicle_number, brand, model, rent_per_day,
                    passenger_capacity=kwargs.get("passenger_capacity", 40))
        else:
            raise ValueError(f"Unknown vehicle type: {v_type}")
        self.vehicles.append(v)
        print(f"  Vehicle added: {v}")
        return v

    def get_available_vehicles(self):
        return [v for v in self.vehicles if v.status == "Available"]

    def list_vehicles(self):
        if not self.vehicles:
            print("  No vehicles in inventory.")
            return
        sorted_v = sorted(self.vehicles, key=lambda x: x.rent_per_day)
        for v in sorted_v:
            print(f"  {v}")

    def search_vehicle(self, vehicle_id):
        v = self._search_vehicle_recursive(self.vehicles, vehicle_id)
        if not v:
            raise InvalidVehicleIDError(f"Vehicle '{vehicle_id}' not found.")
        return v

    # ------------------------------------------------------------------ #
    #  3. BOOKING MANAGEMENT                                               #
    # ------------------------------------------------------------------ #
    @log_booking
    def create_booking(self, customer_id, vehicle_id, booking_date, return_date,
                       pickup_location="", dropoff_location=""):
        customer = self.search_customer(customer_id)
        vehicle = self.search_vehicle(vehicle_id)
        if vehicle.status != "Available":
            raise VehicleNotAvailableError(f"Vehicle {vehicle_id} is not available.")
        fmt = "%Y-%m-%d"
        d1 = datetime.strptime(booking_date, fmt)
        d2 = datetime.strptime(return_date, fmt)
        if (d2 - d1).days < 1:
            raise InvalidRentalPeriodError("Return date must be after booking date.")
        bid = _next_id("B", self.bookings, "booking_id")
        booking = Booking(bid, customer, vehicle, booking_date, return_date,
                          pickup_location=pickup_location, dropoff_location=dropoff_location)
        booking.create_booking()
        self.bookings.append(booking)
        return booking

    def modify_booking(self, booking_id, new_return_date):
        b = next((b for b in self.bookings if b.booking_id == booking_id), None)
        if not b:
            raise ValueError(f"Booking {booking_id} not found.")
        b.modify_booking(new_return_date)

    def cancel_booking(self, booking_id):
        b = next((b for b in self.bookings if b.booking_id == booking_id), None)
        if not b:
            raise ValueError(f"Booking {booking_id} not found.")
        b.cancel_booking()

    def list_bookings(self):
        if not self.bookings:
            print("  No bookings found.")
            return
        for b in self.bookings:
            print(f"  {b}")

    # ------------------------------------------------------------------ #
    #  4. PAYMENT MANAGEMENT                                               #
    # ------------------------------------------------------------------ #
    @log_payment
    def process_payment(self, booking_id, payment_mode):
        booking = next((b for b in self.bookings if b.booking_id == booking_id), None)
        if not booking:
            raise ValueError(f"Booking {booking_id} not found.")
        days = booking.rental_days()
        amount = booking.vehicle.calculate_rent(days)
        gst = round(amount * 0.18, 2)
        total = round(amount + gst, 2)
        pid = f"PAY{random.randint(1000, 9999)}"
        payment = Payment(pid, booking_id, total, payment_mode)
        payment.process_payment()
        self.payments[pid] = payment
        return payment

    def refund_payment(self, payment_id, refund_amount=None):
        p = self.payments.get(payment_id)
        if not p:
            raise ValueError(f"Payment {payment_id} not found.")
        return p.refund_payment(refund_amount)

    # ------------------------------------------------------------------ #
    #  5. INVOICE MANAGEMENT                                               #
    # ------------------------------------------------------------------ #
    def generate_invoice(self, booking_id, damage_charge=0.0, late_penalty=0.0,
                         security_deposit=2000.0):
        booking = next((b for b in self.bookings if b.booking_id == booking_id), None)
        if not booking:
            raise ValueError(f"Booking {booking_id} not found.")
        days = booking.rental_days()
        rental_amount = booking.vehicle.calculate_rent(days)
        inv_id = f"INV{random.randint(1000, 9999)}"
        invoice = Invoice(inv_id, booking, rental_amount, security_deposit,
                          damage_charge, late_penalty)
        invoice.generate_invoice()
        self.invoices.append(invoice)
        return invoice

    # ------------------------------------------------------------------ #
    #  6. RETURN MANAGEMENT                                                #
    # ------------------------------------------------------------------ #
    @log_return
    def process_return(self, booking_id, actual_return_date, damage_charge=0.0):
        booking = next((b for b in self.bookings if b.booking_id == booking_id), None)
        if not booking:
            raise ValueError(f"Booking {booking_id} not found.")
        fmt = "%Y-%m-%d"
        planned = datetime.strptime(booking.return_date, fmt).date()
        actual = datetime.strptime(actual_return_date, fmt).date()
        days_late = max((actual - planned).days, 0)
        late_penalty = 0.0
        if days_late > 0:
            late_penalty = booking.vehicle.calculate_late_penalty(
                days_late, booking.vehicle.rent_per_day)
            print(f"  Late by {days_late} day(s). Penalty: Rs.{late_penalty:.2f}")
        booking.booking_status = "Returned"
        booking.vehicle.status = "Available"
        print(f"  Vehicle {booking.vehicle.vehicle_id} returned successfully.")
        invoice = self.generate_invoice(booking_id, damage_charge, late_penalty)
        return invoice

    # ------------------------------------------------------------------ #
    #  7. MAINTENANCE MANAGEMENT                                           #
    # ------------------------------------------------------------------ #
    def schedule_maintenance(self, vehicle_id, service_date, service_type,
                              service_cost, notes="", insurance_expiry="",
                              fitness_expiry=""):
        vehicle = self.search_vehicle(vehicle_id)
        mid = f"M{random.randint(100, 999)}"
        m = Maintenance(mid, vehicle_id, service_date, service_type,
                        service_cost, notes, insurance_expiry, fitness_expiry)
        vehicle.status = "Maintenance"
        m.schedule_service()
        self.maintenance_records.append(m)
        return m

    def complete_maintenance(self, maintenance_id):
        m = next((x for x in self.maintenance_records
                  if x.maintenance_id == maintenance_id), None)
        if not m:
            print(f"  Maintenance {maintenance_id} not found.")
            return
        m.status = "Completed"
        try:
            v = self.search_vehicle(m.vehicle_id)
            v.status = "Available"
        except InvalidVehicleIDError:
            pass
        print(f"  Maintenance {maintenance_id} completed. Vehicle {m.vehicle_id} now available.")

    # ------------------------------------------------------------------ #
    #  8. REPORT MANAGEMENT                                                #
    # ------------------------------------------------------------------ #
    @log_report
    def generate_reports(self, report_type="all"):
        rid = f"R{random.randint(100, 999)}"
        report = Report(rid, report_type)
        rt = report_type.lower()

        if rt in ("booking", "all"):
            data = [b.to_dict() for b in self.bookings]
            report.generate_report(data)
            report._Report__data = data
            report.export_report("booking_report.csv",
                                 ["booking_id", "customer_id", "vehicle_id",
                                  "booking_date", "return_date", "booking_status"])

        if rt in ("revenue", "all"):
            rev_data = sorted(
                [p.to_dict() for p in self.payments.values()],
                key=lambda x: x["amount"], reverse=True
            )
            report._Report__data = rev_data
            report.export_report("revenue_report.csv",
                                 ["payment_id", "booking_id", "amount",
                                  "payment_mode", "payment_date", "status"])

        if rt in ("vehicle", "all"):
            util_data = []
            for v in self.vehicles:
                count = sum(1 for b in self.bookings if b.vehicle.vehicle_id == v.vehicle_id)
                util_data.append({
                    "vehicle_id": v.vehicle_id,
                    "brand": v.brand,
                    "model": v.model,
                    "status": v.status,
                    "total_rentals": count,
                    "rent_per_day": v.rent_per_day,
                })
            report._Report__data = util_data
            report.export_report("vehicle_utilization.csv",
                                 ["vehicle_id", "brand", "model", "status",
                                  "total_rentals", "rent_per_day"])

        if rt in ("customer", "all"):
            cust_data = [
                {"customer_id": c.customer_id, "name": c.name,
                 "mobile": c.mobile_number, "total_rentals": len(c.rental_history)}
                for c in sorted(self.customers,
                                key=lambda x: len(x.rental_history), reverse=True)
            ]
            report._Report__data = cust_data
            report.export_report("customer_activity.csv",
                                 ["customer_id", "name", "mobile", "total_rentals"])

        stats = Booking.get_rental_statistics(self.bookings)
        print(f"\n  Booking Stats: {stats}")
        return report

    # ------------------------------------------------------------------ #
    #  FILE HANDLING                                                       #
    # ------------------------------------------------------------------ #
    def save_data(self):
        _ensure_data_dir()
        with open(f"{DATA_DIR}/customers.json", "w") as f:
            json.dump([c.to_dict() for c in self.customers], f, indent=2)
        with open(f"{DATA_DIR}/vehicles.json", "w") as f:
            json.dump([v.to_dict() for v in self.vehicles], f, indent=2)
        with open(f"{DATA_DIR}/bookings.json", "w") as f:
            json.dump([b.to_dict() for b in self.bookings], f, indent=2)
        with open(f"{DATA_DIR}/payments.json", "w") as f:
            json.dump({k: v.to_dict() for k, v in self.payments.items()}, f, indent=2)
        with open(f"{DATA_DIR}/maintenance.json", "w") as f:
            json.dump([m.to_dict() for m in self.maintenance_records], f, indent=2)
        with open(f"{DATA_DIR}/invoices.json", "w") as f:
            json.dump([inv.to_dict() for inv in self.invoices], f, indent=2)
        print("  All data saved successfully.")

    def load_data(self):
        _ensure_data_dir()
        try:
            with open(f"{DATA_DIR}/customers.json") as f:
                self.customers = [Customer.from_dict(d) for d in json.load(f)]
            with open(f"{DATA_DIR}/vehicles.json") as f:
                raw = json.load(f)
                self.vehicles = []
                for d in raw:
                    t = d.get("type", "Car")
                    if t == "Car":
                        self.vehicles.append(Car.from_dict(d))
                    elif t == "Bike":
                        self.vehicles.append(Bike.from_dict(d))
                    elif t == "Bus":
                        self.vehicles.append(Bus.from_dict(d))
            with open(f"{DATA_DIR}/payments.json") as f:
                self.payments = {k: Payment.from_dict(v) for k, v in json.load(f).items()}
            with open(f"{DATA_DIR}/maintenance.json") as f:
                self.maintenance_records = [Maintenance.from_dict(d) for d in json.load(f)]
            # bookings need customer + vehicle objects already loaded
            with open(f"{DATA_DIR}/bookings.json") as f:
                raw_bookings = json.load(f)
            self.bookings = []
            for d in raw_bookings:
                c = self._search_customer_recursive(self.customers, d["customer_id"])
                v = self._search_vehicle_recursive(self.vehicles, d["vehicle_id"])
                if c and v:
                    b = Booking(d["booking_id"], c, v,
                                d["booking_date"], d["return_date"], d["booking_status"],
                                d.get("pickup_location", ""), d.get("dropoff_location", ""))
                    Booking._total_bookings -= 1  # constructor incremented it
                    self.bookings.append(b)
            try:
                with open(f"{DATA_DIR}/invoices.json") as f:
                    for d in json.load(f):
                        b = next((x for x in self.bookings if x.booking_id == d["booking_id"]), None)
                        if b:
                            inv = Invoice(d["invoice_id"], b, d["rental_amount"],
                                          d.get("security_deposit", 0),
                                          d.get("damage_charge", 0),
                                          d.get("late_penalty", 0))
                            self.invoices.append(inv)
            except FileNotFoundError:
                pass
            print("  Data loaded successfully.")
        except FileNotFoundError:
            print("  No saved data found. Starting fresh.")
        except Exception as e:
            print(f"  Error loading data: {e}")

    def __str__(self):
        return (f"VehicleRentalManagementSystem | "
                f"Customers: {len(self.customers)} | "
                f"Vehicles: {len(self.vehicles)} | "
                f"Bookings: {len(self.bookings)}")

    def __repr__(self):
        return self.__str__()

    def __len__(self):
        return len(self.bookings)
