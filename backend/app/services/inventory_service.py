from decimal import Decimal

# Synthetic inventory data for demonstration.
# Values reset when the backend server restarts.

_inventory = {
    "gold": Decimal("250.000"),
    "silver": Decimal("1200.000"),
}


def add_opening_stock(metal_type: str, weight_grams: Decimal) -> dict:
    metal = metal_type.strip().lower()

    if metal not in _inventory:
        raise ValueError("Metal type must be gold or silver")

    if weight_grams <= 0:
        raise ValueError("Weight must be greater than zero")

    _inventory[metal] += weight_grams

    return {
        "message": "Opening stock recorded successfully",
        "metal_type": metal,
        "weight_grams": _inventory[metal],
    }


def deduct_stock(metal_type: str, weight_grams: Decimal) -> dict:
    metal = metal_type.strip().lower()

    if metal not in _inventory:
        raise ValueError("Metal type must be gold or silver")

    if weight_grams <= 0:
        raise ValueError("Weight must be greater than zero")

    if _inventory[metal] < weight_grams:
        raise ValueError(
            f"Insufficient {metal} stock. Available: {_inventory[metal]} grams"
        )

    _inventory[metal] -= weight_grams

    return {
        "metal_type": metal,
        "remaining_weight_grams": _inventory[metal],
    }


def get_current_stock() -> dict:
    return {
        "gold_weight_grams": _inventory["gold"],
        "silver_weight_grams": _inventory["silver"],
    }


def get_metal_stock(metal_type: str) -> dict:
    metal = metal_type.strip().lower()

    if metal not in _inventory:
        raise ValueError("Metal type must be gold or silver")

    return {
        "metal_type": metal,
        "weight_grams": str(_inventory[metal]),
    }