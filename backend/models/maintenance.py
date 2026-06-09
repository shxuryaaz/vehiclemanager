from datetime import datetime


class Maintenance:
    def __init__(self, maintenance_id: str, vehicle_id: str, service_date: str,
                 service_type: str, service_cost: float, notes: str = "",
                 insurance_expiry: str = "", fitness_expiry: str = "",
                 status: str = "Scheduled"):
        self.__maintenance_id = maintenance_id
        self.__vehicle_id = vehicle_id
        self.__service_date = service_date
        self.__service_type = service_type
        self.__service_cost = service_cost
        self.__notes = notes
        self.__insurance_expiry = insurance_expiry
        self.__fitness_expiry = fitness_expiry
        self.__status = status

    @property
    def maintenance_id(self):
        return self.__maintenance_id

    @property
    def vehicle_id(self):
        return self.__vehicle_id

    @property
    def service_date(self):
        return self.__service_date

    @property
    def service_cost(self):
        return self.__service_cost

    @property
    def service_type(self):
        return self.__service_type

    @property
    def status(self):
        return self.__status

    @status.setter
    def status(self, value: str):
        self.__status = value

    def schedule_service(self):
        print(f"  Service {self.__maintenance_id} scheduled on {self.__service_date} for vehicle {self.__vehicle_id}.")

    def update_service_record(self, service_type=None, service_cost=None, notes=None):
        if service_type:
            self.__service_type = service_type
        if service_cost is not None:
            self.__service_cost = service_cost
        if notes:
            self.__notes = notes
        print(f"  Maintenance record {self.__maintenance_id} updated.")

    def display(self):
        print(f"\n{'='*50}")
        print(f"  Maintenance ID : {self.__maintenance_id}")
        print(f"  Vehicle ID     : {self.__vehicle_id}")
        print(f"  Service Date   : {self.__service_date}")
        print(f"  Service Type   : {self.__service_type}")
        print(f"  Cost           : Rs. {self.__service_cost:.2f}")
        if self.__notes:
            print(f"  Notes          : {self.__notes}")
        if self.__insurance_expiry:
            print(f"  Insurance Exp  : {self.__insurance_expiry}")
        if self.__fitness_expiry:
            print(f"  Fitness Exp    : {self.__fitness_expiry}")
        print(f"{'='*50}")

    def __str__(self):
        return (f"Maintenance[{self.__maintenance_id}] | Vehicle:{self.__vehicle_id} | "
                f"{self.__service_type} on {self.__service_date} | Rs.{self.__service_cost:.2f}")

    def __repr__(self):
        return f"Maintenance(id={self.__maintenance_id!r}, vehicle_id={self.__vehicle_id!r})"

    def to_dict(self):
        return {
            "maintenance_id": self.__maintenance_id,
            "vehicle_id": self.__vehicle_id,
            "service_date": self.__service_date,
            "service_type": self.__service_type,
            "service_cost": self.__service_cost,
            "notes": self.__notes,
            "insurance_expiry": self.__insurance_expiry,
            "fitness_expiry": self.__fitness_expiry,
            "status": self.__status,
        }

    @classmethod
    def from_dict(cls, data: dict):
        return cls(
            maintenance_id=data["maintenance_id"],
            vehicle_id=data["vehicle_id"],
            service_date=data["service_date"],
            service_type=data["service_type"],
            service_cost=data["service_cost"],
            notes=data.get("notes", ""),
            insurance_expiry=data.get("insurance_expiry", ""),
            fitness_expiry=data.get("fitness_expiry", ""),
            status=data.get("status", "Scheduled"),
        )
