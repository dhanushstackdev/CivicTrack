import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 15, { duration: 0.6 });
    }
  }, [center, map]);
  return null;
}

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationMapPicker({ address, latitude, longitude, onChange }) {
  const [query, setQuery] = useState(address || '');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    setQuery(address || '');
  }, [address]);

  const reverseGeocode = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
      );
      const data = await res.json();
      const display = data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
      setQuery(display);
      onChange({ addressLandmark: display, latitude: lat.toFixed(6), longitude: lon.toFixed(6) });
    } catch {
      onChange({ addressLandmark: query, latitude: lat.toFixed(6), longitude: lon.toFixed(6) });
    }
  };

  const handleInput = (val) => {
    setQuery(val);
    onChange({ addressLandmark: val, latitude, longitude });
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&countrycodes=in&viewbox=76.5,10.8,79.5,8.0&bounded=0&limit=5`
        );
        const data = await res.json();
        setSuggestions(Array.isArray(data) ? data : []);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 350);
  };

  const selectSuggestion = (item) => {
    const lat = Number(item.lat).toFixed(6);
    const lon = Number(item.lon).toFixed(6);
    setQuery(item.display_name);
    setSuggestions([]);
    onChange({ addressLandmark: item.display_name, latitude: lat, longitude: lon });
  };

  const detectGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      reverseGeocode(pos.coords.latitude, pos.coords.longitude);
    });
  };

  const hasCoords = Boolean(latitude && longitude);
  const center = hasCoords ? [Number(latitude), Number(longitude)] : [9.9252, 78.1198];

  return (
    <div>
      <label className="form-label fw-medium">Location / Street Address (Type to search or click on map)</label>
      <div className="input-group mb-2 position-relative">
        <input
          type="text"
          className="form-control"
          placeholder="Search street, area, town in South Tamil Nadu..."
          value={query}
          onChange={(e) => handleInput(e.target.value)}
        />
        <button type="button" className="btn btn-outline-secondary" onClick={detectGps} title="Use my current GPS">
          <i className="bi bi-geo-alt me-1" />GPS
        </button>
      </div>

      {searching && <div className="small text-muted mb-2">Searching locations...</div>}

      {suggestions.length > 0 && (
        <ul className="list-group mb-2 shadow-sm" style={{ maxHeight: 180, overflowY: 'auto' }}>
          {suggestions.map((s) => (
            <button
              type="button"
              key={s.place_id}
              className="list-group-item list-group-item-action small text-start"
              onClick={() => selectSuggestion(s)}
            >
              <i className="bi bi-pin-map text-ct-teal me-2" />
              {s.display_name}
            </button>
          ))}
        </ul>
      )}

      <div className="ct-card overflow-hidden mb-1" style={{ height: 260 }}>
        <MapContainer center={center} zoom={hasCoords ? 15 : 8} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={hasCoords ? center : null} />
          <ClickHandler onPick={reverseGeocode} />
          {hasCoords && (
            <Marker
              position={center}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const pos = e.target.getLatLng();
                  reverseGeocode(pos.lat, pos.lng);
                },
              }}
            />
          )}
        </MapContainer>
      </div>
      <div className="small text-muted">
        {hasCoords
          ? `Selected coordinates: ${latitude}, ${longitude} (click map or drag marker to adjust)`
          : 'Click anywhere on the map or pick a search suggestion to set coordinates automatically.'}
      </div>
    </div>
  );
}
