from models.person import Person


class Employee(Person):
    def __init__(self, person_id: str, name: str, mobile_number: str, address: str,
                 employee_id: str, designation: str):
        super().__init__(person_id, name, mobile_number, address)
        self.__employee_id = employee_id
        self.__designation = designation

    @property
    def employee_id(self):
        return self.__employee_id

    @property
    def designation(self):
        return self.__designation

    def display_details(self):
        print(f"\n{'='*50}")
        print(f"  Employee ID  : {self.__employee_id}")
        print(f"  Name         : {self.name}")
        print(f"  Mobile       : {self.mobile_number}")
        print(f"  Address      : {self.address}")
        print(f"  Designation  : {self.__designation}")
        print(f"{'='*50}")

    def manage_booking(self, system, action: str, booking_id: str):
        print(f"  [{self.__employee_id}] Managing booking {booking_id} - Action: {action}")

    def generate_report(self, system, report_type: str):
        return system.generate_reports(report_type)

    def to_dict(self):
        base = super().to_dict()
        base.update({
            "employee_id": self.__employee_id,
            "designation": self.__designation,
        })
        return base

    @classmethod
    def from_dict(cls, data: dict):
        return cls(
            person_id=data["person_id"],
            name=data["name"],
            mobile_number=data["mobile_number"],
            address=data["address"],
            employee_id=data["employee_id"],
            designation=data["designation"],
        )

    def __str__(self):
        return f"Employee[{self.__employee_id}] - {self.name} ({self.__designation})"

    def __repr__(self):
        return f"Employee(employee_id={self.__employee_id!r}, name={self.name!r})"
