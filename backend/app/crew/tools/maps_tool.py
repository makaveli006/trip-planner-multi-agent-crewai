import requests
from pydantic import BaseModel, Field
from crewai.tools import BaseTool
from app.config import get_settings

ORS_BASE = "https://api.openrouteservice.org"


class DirectionsInput(BaseModel):
    origin: str = Field(description="Origin as 'longitude,latitude' (e.g. '113.264385,23.129112')")
    destination: str = Field(description="Destination as 'longitude,latitude' (e.g. '113.328953,23.137024')")


class GeocodingInput(BaseModel):
    query: str = Field(description="Place name or address to geocode (e.g. 'Guangzhou, China')")


class RoutingTool(BaseTool):
    name: str = "Route Planner"
    description: str = (
        "Get driving directions between two points. Provide origin and destination "
        "as 'longitude,latitude' strings. Returns distance (km) and duration (minutes)."
    )
    args_schema: type[BaseModel] = DirectionsInput

    def _run(self, origin: str, destination: str) -> str:
        settings = get_settings()
        if not settings.ORS_API_KEY:
            return "OpenRouteService API key not configured."

        start = [float(x) for x in origin.split(",")]
        end = [float(x) for x in destination.split(",")]

        resp = requests.post(
            f"{ORS_BASE}/v2/directions/driving-car",
            json={"coordinates": [start, end]},
            headers={"Authorization": settings.ORS_API_KEY},
            timeout=15,
        )

        if resp.status_code != 200:
            return f"Routing API error: {resp.status_code} — {resp.text[:200]}"

        data = resp.json()
        seg = data["routes"][0]["summary"]
        dist_km = round(seg["distance"] / 1000, 1)
        dur_min = round(seg["duration"] / 60, 1)
        return f"Distance: {dist_km} km, Duration: {dur_min} minutes"


class GeocodingTool(BaseTool):
    name: str = "Geocoder"
    description: str = (
        "Convert a place name or address into geographic coordinates. "
        "Returns latitude, longitude, and the matched place label."
    )
    args_schema: type[BaseModel] = GeocodingInput

    def _run(self, query: str) -> str:
        settings = get_settings()
        if not settings.ORS_API_KEY:
            return "OpenRouteService API key not configured."

        resp = requests.get(
            f"{ORS_BASE}/geocode/search",
            params={"api_key": settings.ORS_API_KEY, "text": query, "size": 3},
            timeout=15,
        )

        if resp.status_code != 200:
            return f"Geocoding API error: {resp.status_code} — {resp.text[:200]}"

        features = resp.json().get("features", [])
        if not features:
            return f"No results found for '{query}'"

        results = []
        for f in features:
            coords = f["geometry"]["coordinates"]
            label = f["properties"].get("label", "Unknown")
            results.append(f"- {label} → lon={coords[0]}, lat={coords[1]}")
        return "\n".join(results)
