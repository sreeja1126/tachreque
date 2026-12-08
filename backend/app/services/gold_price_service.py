
import json
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from urllib.request import Request, urlopen


API_URL = "https://api.gold-api.com/price/XAU/INR"

TROY_OUNCE_IN_GRAMS = Decimal("31.1035")
CACHE_DURATION = timedelta(hours=1)

_cached_price = None
_cache_expiry = None


def get_gold_price():
    global _cached_price, _cache_expiry

    now = datetime.now(timezone.utc)

    # Return cached data if it is still valid.
    if _cached_price is not None and now < _cache_expiry:
        return _cached_price

    request = Request(
        API_URL,
        headers={"User-Agent": "Tachreque-Backend/1.0"},
    )

    try:
        with urlopen(request, timeout=15) as response:
            data = json.loads(response.read().decode("utf-8"))

        price_per_ounce = Decimal(str(data["price"]))

        if price_per_ounce <= 0:
            raise ValueError("Invalid gold price received")

        price_per_gram = (
            price_per_ounce / TROY_OUNCE_IN_GRAMS
        ).quantize(Decimal("0.01"))

        fetched_at = datetime.now(timezone.utc)

        result = {
            "metal": "Gold",
            "symbol": "XAU",
            "currency": "INR",
            "unit": "gram",
            "spot_price_per_ounce_inr": str(price_per_ounce),
            "spot_price_per_gram_inr": str(price_per_gram),
            "source": "Gold API",
            "source_updated_at": data.get("updatedAt"),
            "fetched_at": fetched_at.isoformat(),
            "next_refresh_at": (
                fetched_at + CACHE_DURATION
            ).isoformat(),
        }

        _cached_price = result
        _cache_expiry = fetched_at + CACHE_DURATION

        return result

    except Exception as error:
        # Do not replace a valid cached price with an error.
        if _cached_price is not None:
            return {
                **_cached_price,
                "warning": "Price refresh failed; showing cached price.",
            }

        raise RuntimeError(
            f"Unable to retrieve gold price: {error}"
        ) from error
