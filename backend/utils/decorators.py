import functools
from datetime import datetime

LOG_FILE = "backend/data/activity.log"


def _log(event: str, details: str):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{timestamp}] {event}: {details}\n"
    try:
        with open(LOG_FILE, "a") as f:
            f.write(line)
    except Exception:
        pass
    print(f"  LOG -> {line.strip()}")


def log_booking(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        _log("BOOKING", f"Function '{func.__name__}' called")
        return result
    return wrapper


def log_payment(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        _log("PAYMENT", f"Function '{func.__name__}' called")
        return result
    return wrapper


def log_return(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        _log("RETURN", f"Function '{func.__name__}' called")
        return result
    return wrapper


def log_report(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        _log("REPORT", f"Function '{func.__name__}' called")
        return result
    return wrapper
