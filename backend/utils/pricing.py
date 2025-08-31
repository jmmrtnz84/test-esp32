def calculate_price(duration_minutes):
    # Base price: 150 pesos for the first 70 minutes (60:00 to 69:59)
    base_price = 150.0
    
    if duration_minutes < 70:  # 0 to 69 minutes and 59 seconds
        return base_price
    
    # After 70 minutes, charge 25 pesos for every 10-minute block
    # 70-79 minutes = +25 (175 total)
    # 80-89 minutes = +50 (200 total)
    # 90-99 minutes = +75 (225 total), etc.
    
    extra_minutes = duration_minutes - 70
    extra_periods = (extra_minutes // 10) + 1
    extra_charge = extra_periods * 25.0
    
    return base_price + extra_charge

# Pricing constants (if gagawing configurable, optional for now)
BASE_PRICE = 150.0
BASE_DURATION_MINUTES = 70
EXTRA_PERIOD_MINUTES = 10
EXTRA_PERIOD_PRICE = 25.0