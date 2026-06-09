import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
from system import VehicleRentalManagementSystem
from utils.exceptions import (
    InvalidCustomerIDError, InvalidVehicleIDError,
    VehicleNotAvailableError, InvalidRentalPeriodError,
    InvalidPaymentAmountError,
)

app = Flask(__name__)

# CORS — strip trailing slashes from any provided origins.
# supports_credentials must be False when using wildcard origin.
_raw = os.environ.get("ALLOWED_ORIGINS", "*")
if _raw.strip() == "*":
    CORS(app)
else:
    _origins = [o.strip().rstrip("/") for o in _raw.split(",") if o.strip()]
    CORS(app, origins=_origins)

# Simple credentials — override via env vars on Render
ADMIN_USER = os.environ.get("ADMIN_USERNAME", "admin")
ADMIN_PASS = os.environ.get("ADMIN_PASSWORD", "admin123")

# Load system data on startup
system = VehicleRentalManagementSystem()
system.load_data()


def ok(data=None, msg="Success"):
    return jsonify({"ok": True, "msg": msg, "data": data})


def err(msg, code=400):
    return jsonify({"ok": False, "msg": str(msg)}), code


def _autosave():
    system.save_data()


# ------------------------------------------------------------------ #
#  AUTH                                                                #
# ------------------------------------------------------------------ #
@app.route("/api/auth/login", methods=["POST"])
def login():
    body = request.json or {}
    if body.get("username") == ADMIN_USER and body.get("password") == ADMIN_PASS:
        return ok({"username": ADMIN_USER}, "Login successful")
    return err("Invalid username or password", 401)


# ------------------------------------------------------------------ #
#  DASHBOARD                                                           #
# ------------------------------------------------------------------ #
@app.route("/api/dashboard")
def dashboard():
    from models.booking import Booking
    stats = Booking.get_rental_statistics(system.bookings)
    available = len(system.get_available_vehicles())
    total_rev = sum(p.amount for p in system.payments.values() if p.status == "Completed")
    maintenance_count = len([v for v in system.vehicles if v.status == "Maintenance"])
    return ok({
        "total_customers":    len(system.customers),
        "total_vehicles":     len(system.vehicles),
        "available_vehicles": available,
        "booking_stats":      stats,
        "total_revenue":      total_rev,
        "maintenance_count":  maintenance_count,
        "recent_bookings":    [b.to_dict() for b in system.bookings[-5:]],
    })


# ------------------------------------------------------------------ #
#  CUSTOMERS                                                           #
# ------------------------------------------------------------------ #
@app.route("/api/customers", methods=["GET"])
def list_customers():
    data = sorted(
        [c.to_dict() for c in system.customers],
        key=lambda x: len(x.get("rental_history", [])), reverse=True
    )
    return ok(data)


@app.route("/api/customers/<cid>", methods=["GET"])
def get_customer(cid):
    try:
        return ok(system.search_customer(cid).to_dict())
    except InvalidCustomerIDError as e:
        return err(e, 404)


@app.route("/api/customers", methods=["POST"])
def register_customer():
    body = request.json or {}
    try:
        c = system.register_customer(
            body["name"], body["mobile"], body["address"], body["license_no"]
        )
        _autosave()
        return ok(c.to_dict(), "Customer registered"), 201
    except KeyError as e:
        return err(f"Missing field: {e}")
    except Exception as e:
        return err(e)


@app.route("/api/customers/<cid>", methods=["PUT"])
def update_customer(cid):
    body = request.json or {}
    try:
        system.update_customer(cid, body.get("name"), body.get("mobile"), body.get("address"))
        _autosave()
        return ok(msg="Customer updated")
    except InvalidCustomerIDError as e:
        return err(e, 404)


# ------------------------------------------------------------------ #
#  VEHICLES                                                            #
# ------------------------------------------------------------------ #
@app.route("/api/vehicles", methods=["GET"])
def list_vehicles():
    return ok([v.to_dict() for v in sorted(system.vehicles, key=lambda v: v.rent_per_day)])


@app.route("/api/vehicles/available", methods=["GET"])
def available_vehicles():
    return ok([v.to_dict() for v in system.get_available_vehicles()])


@app.route("/api/vehicles/<vid>", methods=["GET"])
def get_vehicle(vid):
    try:
        return ok(system.search_vehicle(vid).to_dict())
    except InvalidVehicleIDError as e:
        return err(e, 404)


@app.route("/api/vehicles", methods=["POST"])
def add_vehicle():
    body = request.json or {}
    try:
        v = system.add_vehicle(
            body["type"], body["vehicle_number"], body["brand"],
            body["model"], float(body["rent_per_day"]),
            fuel_type=body.get("fuel_type", "Petrol"),
            seating_capacity=int(body.get("seating_capacity", 5)),
            engine_capacity=int(body.get("engine_capacity", 150)),
            passenger_capacity=int(body.get("passenger_capacity", 40)),
        )
        _autosave()
        return ok(v.to_dict(), "Vehicle added"), 201
    except KeyError as e:
        return err(f"Missing field: {e}")
    except Exception as e:
        return err(e)


@app.route("/api/vehicles/<vid>", methods=["PUT"])
def update_vehicle(vid):
    body = request.json or {}
    try:
        v = system.search_vehicle(vid)
        if "rent_per_day" in body:
            v.rent_per_day = float(body["rent_per_day"])
        if "status" in body:
            v.status = body["status"]
        _autosave()
        return ok(v.to_dict(), "Vehicle updated")
    except InvalidVehicleIDError as e:
        return err(e, 404)


# ------------------------------------------------------------------ #
#  BOOKINGS                                                            #
# ------------------------------------------------------------------ #
@app.route("/api/bookings", methods=["GET"])
def list_bookings():
    return ok([b.to_dict() for b in system.bookings])


@app.route("/api/bookings", methods=["POST"])
def create_booking():
    body = request.json or {}
    try:
        b = system.create_booking(
            body["customer_id"], body["vehicle_id"],
            body["booking_date"], body["return_date"],
            pickup_location=body.get("pickup_location", ""),
            dropoff_location=body.get("dropoff_location", ""),
        )
        _autosave()
        return ok(b.to_dict(), "Booking created"), 201
    except (InvalidCustomerIDError, InvalidVehicleIDError) as e:
        return err(e, 404)
    except (VehicleNotAvailableError, InvalidRentalPeriodError) as e:
        return err(e)
    except KeyError as e:
        return err(f"Missing field: {e}")


@app.route("/api/bookings/<bid>", methods=["PUT"])
def modify_booking(bid):
    body = request.json or {}
    try:
        system.modify_booking(bid, body["return_date"])
        _autosave()
        return ok(msg="Booking modified")
    except (ValueError, KeyError) as e:
        return err(e)


@app.route("/api/bookings/<bid>", methods=["DELETE"])
def cancel_booking(bid):
    try:
        system.cancel_booking(bid)
        _autosave()
        return ok(msg="Booking cancelled")
    except ValueError as e:
        return err(e, 404)


# ------------------------------------------------------------------ #
#  PAYMENTS                                                            #
# ------------------------------------------------------------------ #
@app.route("/api/payments", methods=["GET"])
def list_payments():
    return ok([p.to_dict() for p in system.payments.values()])


@app.route("/api/payments", methods=["POST"])
def process_payment():
    body = request.json or {}
    try:
        p = system.process_payment(body["booking_id"], body["payment_mode"])
        _autosave()
        return ok(p.to_dict(), "Payment processed"), 201
    except (InvalidPaymentAmountError, ValueError) as e:
        return err(e)
    except KeyError as e:
        return err(f"Missing field: {e}")


@app.route("/api/payments/<pid>/refund", methods=["POST"])
def refund_payment(pid):
    body = request.json or {}
    try:
        amount = system.refund_payment(pid, body.get("amount"))
        _autosave()
        return ok({"refunded": amount}, "Refund processed")
    except ValueError as e:
        return err(e, 404)


# ------------------------------------------------------------------ #
#  INVOICES                                                            #
# ------------------------------------------------------------------ #
@app.route("/api/invoices", methods=["GET"])
def list_invoices():
    return ok([inv.to_dict() for inv in system.invoices])


@app.route("/api/invoices/<inv_id>/full", methods=["GET"])
def get_invoice_full(inv_id):
    inv = next((i for i in system.invoices if i.invoice_id == inv_id), None)
    if not inv:
        return err("Invoice not found", 404)
    inv_d = inv.to_dict()
    b = next((x for x in system.bookings if x.booking_id == inv_d["booking_id"]), None)
    if not b:
        return err("Booking not found", 404)
    payment = next((p for p in system.payments.values() if p.booking_id == b.booking_id), None)
    b_d = b.to_dict()
    v_d = b.vehicle.to_dict()
    c_d = b.customer.to_dict()
    return ok({
        "invoice_id":   inv_d["invoice_id"],
        "booking_id":   inv_d["booking_id"],
        "invoice_date": datetime.now().strftime("%Y-%m-%d"),
        "customer": {
            "name":    c_d.get("name", ""),
            "mobile":  c_d.get("mobile_number", ""),
            "address": c_d.get("address", ""),
            "license": c_d.get("driving_license_number", ""),
        },
        "vehicle": {
            "brand":     v_d.get("brand", ""),
            "model":     v_d.get("model", ""),
            "number":    v_d.get("vehicle_number", ""),
            "type":      v_d.get("type", ""),
            "fuel_type": v_d.get("fuel_type", "N/A"),
        },
        "trip": {
            "pickup_location":  b_d.get("pickup_location", ""),
            "dropoff_location": b_d.get("dropoff_location", ""),
            "booking_date":     b_d.get("booking_date", ""),
            "return_date":      b_d.get("return_date", ""),
            "rental_days":      b.rental_days(),
        },
        "charges": {
            "rental_amount":    inv_d["rental_amount"],
            "gst_amount":       inv_d["gst_amount"],
            "damage_charge":    inv_d["damage_charge"],
            "late_penalty":     inv_d["late_penalty"],
            "security_deposit": inv_d["security_deposit"],
            "total_amount":     inv_d["total_amount"],
        },
        "payment": {
            "mode":   payment.payment_mode if payment else "N/A",
            "status": payment.status       if payment else "Pending",
            "date":   payment.payment_date if payment else "",
        },
    })


@app.route("/api/invoices", methods=["POST"])
def generate_invoice():
    body = request.json or {}
    try:
        inv = system.generate_invoice(
            body["booking_id"],
            damage_charge=float(body.get("damage_charge", 0)),
            late_penalty=float(body.get("late_penalty", 0)),
            security_deposit=float(body.get("security_deposit", 2000)),
        )
        _autosave()
        return ok(inv.to_dict(), "Invoice generated"), 201
    except (ValueError, KeyError) as e:
        return err(e)


# ------------------------------------------------------------------ #
#  RETURNS                                                             #
# ------------------------------------------------------------------ #
@app.route("/api/returns", methods=["POST"])
def process_return():
    body = request.json or {}
    # actual_return_date is optional — defaults to today
    actual_return_date = body.get(
        "actual_return_date",
        datetime.now().strftime("%Y-%m-%d")
    )
    try:
        inv = system.process_return(
            body["booking_id"],
            actual_return_date,
            float(body.get("damage_charge", 0)),
        )
        _autosave()
        return ok(inv.to_dict(), "Return processed"), 201
    except (ValueError, KeyError) as e:
        return err(e)


# ------------------------------------------------------------------ #
#  MAINTENANCE                                                         #
# ------------------------------------------------------------------ #
@app.route("/api/maintenance", methods=["GET"])
def list_maintenance():
    return ok([m.to_dict() for m in system.maintenance_records])


@app.route("/api/maintenance", methods=["POST"])
def schedule_maintenance():
    body = request.json or {}
    try:
        m = system.schedule_maintenance(
            body["vehicle_id"], body["service_date"],
            body["service_type"], float(body.get("service_cost", 0)),
            body.get("notes", ""),
            body.get("insurance_expiry", ""),
            body.get("fitness_expiry", ""),
        )
        _autosave()
        return ok(m.to_dict(), "Maintenance scheduled"), 201
    except (InvalidVehicleIDError, KeyError) as e:
        return err(e)


@app.route("/api/maintenance/<mid>/complete", methods=["PUT"])
def complete_maintenance(mid):
    system.complete_maintenance(mid)
    _autosave()
    return ok(msg="Maintenance completed")


# ------------------------------------------------------------------ #
#  REPORTS                                                             #
# ------------------------------------------------------------------ #
@app.route("/api/reports/<report_type>", methods=["GET"])
def generate_report(report_type):
    valid = {"rental", "payment", "vehicle", "customer", "maintenance"}
    if report_type not in valid:
        return err(f"Invalid type. Choose from: {', '.join(sorted(valid))}")

    if report_type == "rental":
        data = []
        for b in system.bookings:
            days = b.rental_days()
            base = b.vehicle.calculate_rent(days)
            data.append({
                "booking_id":    b.booking_id,
                "customer_id":   b.customer_id,
                "vehicle_id":    b.vehicle_id,
                "booking_date":  b.booking_date,
                "return_date":   b.return_date,
                "status":        b.booking_status,
                "rental_days":   days,
                "base_rent":     round(base, 2),
                "gst":           round(base * 0.18, 2),
                "total":         round(base * 1.18, 2),
            })

    elif report_type == "payment":
        data = [p.to_dict() for p in system.payments.values()]

    elif report_type == "vehicle":
        booking_counts = {}
        for b in system.bookings:
            booking_counts[b.vehicle_id] = booking_counts.get(b.vehicle_id, 0) + 1
        data = []
        for v in system.vehicles:
            d = v.to_dict()
            d["total_rentals"] = booking_counts.get(v.vehicle_id, 0)
            data.append(d)
        data.sort(key=lambda x: x["total_rentals"], reverse=True)

    elif report_type == "customer":
        booking_to_customer = {b.booking_id: b.customer_id for b in system.bookings}
        revenue_by_customer = {}
        for p in system.payments.values():
            cid = booking_to_customer.get(p.booking_id)
            if cid:
                revenue_by_customer[cid] = revenue_by_customer.get(cid, 0) + p.amount
        data = []
        for c in system.customers:
            data.append({
                "customer_id":   c.customer_id,
                "name":          c.name,
                "mobile":        c.mobile_number,
                "address":       c.address,
                "license":       c.driving_license_number,
                "total_rentals": len(c.rental_history),
                "total_spent":   round(revenue_by_customer.get(c.customer_id, 0), 2),
            })
        data.sort(key=lambda x: x["total_rentals"], reverse=True)

    elif report_type == "maintenance":
        data = [m.to_dict() for m in system.maintenance_records]

    return ok(data)


# ------------------------------------------------------------------ #
#  ENTRYPOINT                                                          #
# ------------------------------------------------------------------ #
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_ENV", "development") == "development"
    print(f"\n  VRM API running at http://localhost:{port}\n")
    app.run(host="0.0.0.0", port=port, debug=debug)
