import requests

def get_geo_location(ip: str):
    """
    Looks up approximate geolocation for an IP using the free ip-api.com service.
    Returns lat, lon, country, city — or None values if lookup fails.
    """
    try:
        response = requests.get(f"http://ip-api.com/json/{ip}", timeout=3)
        data = response.json()
        if data.get("status") == "success":
            return {
                "lat": data.get("lat"),
                "lon": data.get("lon"),
                "country": data.get("country"),
                "city": data.get("city"),
            }
    except Exception:
        pass

    return {"lat": None, "lon": None, "country": None, "city": None}