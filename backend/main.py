import os
import sys

os.chdir(os.path.dirname(os.path.abspath(__file__)) + "/..")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))

from system import VehicleRentalManagementSystem
from utils.exceptions import (
    InvalidCustomerIDError, InvalidVehicleIDError,
    VehicleNotAvailableError, InvalidRentalPeriodError,
    InvalidPaymentAmountError, IncorrectUserInputError,
)


def clear():
    os.system("cls" if os.name == "nt" else "clear")


def header(title: str):
    print(f"\n{'='*55}")
    print(f"  {title}")
    print(f"{'='*55}")


def pause():
    input("\n  Press Enter to continue...")


def get_input(prompt: str, cast=str, required=True):
    while True:
        val = input(f"  {prompt}: ").strip()
        if not val and required:
            print("  Input cannot be empty.")
            continue
        try:
            return cast(val) if val else None
        except ValueError:
            print(f"  Invalid input. Expected {cast.__name__}.")


# ------------------------------------------------------------------ #
#  CUSTOMER MANAGEMENT MENU                                            #
# ------------------------------------------------------------------ #
def customer_menu(system: VehicleRentalManagementSystem):
    while True:
        header("CUSTOMER MANAGEMENT")
        print("  1. Register New Customer")
        print("  2. Update Customer Details")
        print("  3. Search Customer")
        print("  4. View All Customers")
        print("  5. View Rental History")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                name = get_input("Full Name")
                mobile = get_input("Mobile Number")
                address = get_input("Address")
                license_no = get_input("Driving License Number")
                system.register_customer(name, mobile, address, license_no)
            elif choice == "2":
                cid = get_input("Customer ID")
                name = get_input("New Name (Enter to skip)", required=False)
                mobile = get_input("New Mobile (Enter to skip)", required=False)
                address = get_input("New Address (Enter to skip)", required=False)
                system.update_customer(cid, name, mobile, address)
            elif choice == "3":
                cid = get_input("Customer ID")
                c = system.search_customer(cid)
                c.display_details()
            elif choice == "4":
                header("ALL CUSTOMERS")
                system.list_customers()
            elif choice == "5":
                cid = get_input("Customer ID")
                c = system.search_customer(cid)
                c.view_rental_history()
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except (InvalidCustomerIDError, IncorrectUserInputError) as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  VEHICLE MANAGEMENT MENU                                             #
# ------------------------------------------------------------------ #
def vehicle_menu(system: VehicleRentalManagementSystem):
    while True:
        header("VEHICLE MANAGEMENT")
        print("  1. Add New Vehicle")
        print("  2. List All Vehicles")
        print("  3. List Available Vehicles")
        print("  4. Search Vehicle")
        print("  5. Update Vehicle Rent")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                print("  Types: car / bike / bus")
                v_type = get_input("Vehicle Type")
                v_num = get_input("Vehicle Number (e.g. MH01AB1234)")
                brand = get_input("Brand")
                model = get_input("Model")
                rent = get_input("Rent Per Day (Rs.)", float)
                kwargs = {}
                if v_type.lower() == "car":
                    kwargs["fuel_type"] = get_input("Fuel Type (Petrol/Diesel/Electric)")
                    kwargs["seating_capacity"] = get_input("Seating Capacity", int)
                elif v_type.lower() == "bike":
                    kwargs["engine_capacity"] = get_input("Engine Capacity (cc)", int)
                elif v_type.lower() == "bus":
                    kwargs["passenger_capacity"] = get_input("Passenger Capacity", int)
                system.add_vehicle(v_type, v_num, brand, model, rent, **kwargs)
            elif choice == "2":
                header("ALL VEHICLES")
                system.list_vehicles()
            elif choice == "3":
                header("AVAILABLE VEHICLES")
                avail = system.get_available_vehicles()
                if not avail:
                    print("  No vehicles available.")
                else:
                    for v in avail:
                        print(f"  {v}")
            elif choice == "4":
                vid = get_input("Vehicle ID")
                v = system.search_vehicle(vid)
                v.display_vehicle()
            elif choice == "5":
                vid = get_input("Vehicle ID")
                v = system.search_vehicle(vid)
                new_rent = get_input("New Rent Per Day (Rs.)", float)
                v.rent_per_day = new_rent
                print(f"  Rent updated for {v.vehicle_id}.")
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except (InvalidVehicleIDError, ValueError) as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  BOOKING MANAGEMENT MENU                                             #
# ------------------------------------------------------------------ #
def booking_menu(system: VehicleRentalManagementSystem):
    while True:
        header("BOOKING MANAGEMENT")
        print("  1. Create Booking")
        print("  2. Modify Booking")
        print("  3. Cancel Booking")
        print("  4. List All Bookings")
        print("  5. Booking Statistics")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                cid = get_input("Customer ID")
                vid = get_input("Vehicle ID")
                bd = get_input("Booking Date (YYYY-MM-DD)")
                rd = get_input("Return Date (YYYY-MM-DD)")
                system.create_booking(cid, vid, bd, rd)
            elif choice == "2":
                bid = get_input("Booking ID")
                nrd = get_input("New Return Date (YYYY-MM-DD)")
                system.modify_booking(bid, nrd)
            elif choice == "3":
                bid = get_input("Booking ID")
                system.cancel_booking(bid)
            elif choice == "4":
                header("ALL BOOKINGS")
                system.list_bookings()
            elif choice == "5":
                from models.booking import Booking
                stats = Booking.get_rental_statistics(system.bookings)
                print(f"\n  Total Bookings   : {stats['total']}")
                print(f"  Active           : {stats['active']}")
                print(f"  Completed        : {stats['completed']}")
                print(f"  Cancelled        : {stats['cancelled']}")
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except (InvalidCustomerIDError, InvalidVehicleIDError,
                VehicleNotAvailableError, InvalidRentalPeriodError, ValueError) as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  PAYMENT MANAGEMENT MENU                                             #
# ------------------------------------------------------------------ #
def payment_menu(system: VehicleRentalManagementSystem):
    while True:
        header("PAYMENT MANAGEMENT")
        print("  1. Process Payment for Booking")
        print("  2. Process Refund")
        print("  3. List All Payments")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                bid = get_input("Booking ID")
                print("  Modes: Cash / UPI / Card / NetBanking")
                mode = get_input("Payment Mode")
                system.process_payment(bid, mode)
            elif choice == "2":
                pid = get_input("Payment ID")
                amt = get_input("Refund Amount (Enter for full refund)", float, required=False)
                system.refund_payment(pid, amt)
            elif choice == "3":
                header("ALL PAYMENTS")
                if not system.payments:
                    print("  No payments recorded.")
                else:
                    for p in system.payments.values():
                        print(f"  {p}")
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except (InvalidPaymentAmountError, ValueError) as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  INVOICE MANAGEMENT MENU                                             #
# ------------------------------------------------------------------ #
def invoice_menu(system: VehicleRentalManagementSystem):
    while True:
        header("INVOICE MANAGEMENT")
        print("  1. Generate Invoice for Booking")
        print("  2. List All Invoices")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                bid = get_input("Booking ID")
                dmg = get_input("Damage Charge (Rs., 0 if none)", float, required=False) or 0.0
                dep = get_input("Security Deposit (Rs.)", float, required=False) or 2000.0
                system.generate_invoice(bid, damage_charge=dmg, security_deposit=dep)
            elif choice == "2":
                if not system.invoices:
                    print("  No invoices generated.")
                else:
                    for inv in system.invoices:
                        print(f"  {inv}")
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except ValueError as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  RETURN MANAGEMENT MENU                                              #
# ------------------------------------------------------------------ #
def return_menu(system: VehicleRentalManagementSystem):
    while True:
        header("VEHICLE RETURN MANAGEMENT")
        print("  1. Process Vehicle Return")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                bid = get_input("Booking ID")
                ard = get_input("Actual Return Date (YYYY-MM-DD)")
                dmg = get_input("Damage Charge (Rs., 0 if none)", float, required=False) or 0.0
                system.process_return(bid, ard, dmg)
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except ValueError as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  MAINTENANCE MANAGEMENT MENU                                         #
# ------------------------------------------------------------------ #
def maintenance_menu(system: VehicleRentalManagementSystem):
    while True:
        header("MAINTENANCE MANAGEMENT")
        print("  1. Schedule Maintenance")
        print("  2. Mark Maintenance Complete")
        print("  3. View All Maintenance Records")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        try:
            if choice == "1":
                vid = get_input("Vehicle ID")
                sd = get_input("Service Date (YYYY-MM-DD)")
                st = get_input("Service Type (e.g. Oil Change, Tyre Replacement)")
                sc = get_input("Service Cost (Rs.)", float)
                notes = get_input("Notes (optional)", required=False) or ""
                ins = get_input("Insurance Expiry Date (optional)", required=False) or ""
                fit = get_input("Fitness Certificate Expiry (optional)", required=False) or ""
                system.schedule_maintenance(vid, sd, st, sc, notes, ins, fit)
            elif choice == "2":
                mid = get_input("Maintenance ID")
                system.complete_maintenance(mid)
            elif choice == "3":
                if not system.maintenance_records:
                    print("  No maintenance records.")
                else:
                    for m in system.maintenance_records:
                        m.display()
            elif choice == "0":
                break
            else:
                print("  Invalid option.")
        except (InvalidVehicleIDError, ValueError) as e:
            print(f"  Error: {e}")
        pause()


# ------------------------------------------------------------------ #
#  REPORT MANAGEMENT MENU                                              #
# ------------------------------------------------------------------ #
def report_menu(system: VehicleRentalManagementSystem):
    while True:
        header("REPORT GENERATION")
        print("  1. All Reports")
        print("  2. Booking Report")
        print("  3. Revenue Report")
        print("  4. Vehicle Utilization Report")
        print("  5. Customer Activity Report")
        print("  0. Back")
        choice = get_input("Choice", required=False) or "0"
        type_map = {"1": "all", "2": "booking", "3": "revenue",
                    "4": "vehicle", "5": "customer"}
        if choice in type_map:
            system.generate_reports(type_map[choice])
        elif choice == "0":
            break
        else:
            print("  Invalid option.")
        pause()


# ------------------------------------------------------------------ #
#  MAIN MENU                                                           #
# ------------------------------------------------------------------ #
def main():
    system = VehicleRentalManagementSystem()
    print("\n" + "="*55)
    print("    VEHICLE RENTAL MANAGEMENT SYSTEM")
    print("="*55)
    system.load_data()

    menu_map = {
        "1": ("Customer Management", customer_menu),
        "2": ("Vehicle Management", vehicle_menu),
        "3": ("Booking Management", booking_menu),
        "4": ("Payment Management", payment_menu),
        "5": ("Invoice Management", invoice_menu),
        "6": ("Vehicle Return Management", return_menu),
        "7": ("Maintenance Management", maintenance_menu),
        "8": ("Report Generation", report_menu),
    }

    while True:
        header("MAIN MENU")
        for k, (label, _) in menu_map.items():
            print(f"  {k}. {label}")
        print("  9. Save Data")
        print("  10. Load Data")
        print("  0. Exit")
        choice = get_input("Choice", required=False) or "0"

        if choice in menu_map:
            menu_map[choice][1](system)
        elif choice == "9":
            system.save_data()
            pause()
        elif choice == "10":
            system.load_data()
            pause()
        elif choice == "0":
            save = get_input("Save before exiting? (y/n)", required=False) or "n"
            if save.lower() == "y":
                system.save_data()
            print("\n  Thank you for using Vehicle Rental Management System.\n")
            break
        else:
            print("  Invalid option.")
            pause()


if __name__ == "__main__":
    main()
