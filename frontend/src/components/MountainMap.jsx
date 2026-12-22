
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import { MapPin, Search, Mountain, X } from "lucide-react";
import api from "../services/api";
import "leaflet/dist/leaflet.css";

const mountainIcon = L.divIcon({
  className: "peakrisk-map-marker",
  html: '<div class="peak-marker-dot"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
});

export default function MountainMap() {
  const [mountains, setMountains] = useState([]);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMountains = async () => {
      try {
        setLoading(true);
        const response = await api.get("/mountains");
        setMountains(response.data);
        setError("");
      } catch (err) {
        setError("Unable to load mountain data. Check whether the backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchMountains();
  }, []);

  const mappedMountains = useMemo(() => {
    return mountains.filter(
      (mountain) =>
        mountain.latitude !== null &&
        mountain.longitude !== null &&
        Number.isFinite(Number(mountain.latitude)) &&
        Number.isFinite(Number(mountain.longitude))
    );
  }, [mountains]);

  const regions = useMemo(
    () => [...new Set(mappedMountains.map((m) => m.region).filter((r) => r != null))].sort((a, b) => a - b),
    [mappedMountains]
  );

  const filteredMountains = useMemo(() => {
    return mappedMountains.filter((mountain) => {
      const matchesSearch =
        mountain.peakName?.toLowerCase().includes(search.toLowerCase()) ||
        mountain.peakName2?.toLowerCase().includes(search.toLowerCase());

      const matchesRegion =
        region === "all" || String(mountain.region) === region;

      return matchesSearch && matchesRegion;
    });
  }, [mappedMountains, search, region]);

  if (loading) {
    return <div className="map-message">Loading mountain locations...</div>;
  }

  if (error) {
    return <div className="map-message map-error">{error}</div>;
  }

  return (
    <div className="mountain-map-page">
      <div className="map-heading">
        <div>
          <div className="map-eyebrow">
            <MapPin size={15} /> GEOGRAPHIC EXPLORATION
          </div>
          <h2>Himalayan Mountain Map</h2>
          <p>Explore mountain locations across the Himalayan region.</p>
        </div>

        <div className="map-count">
          <Mountain size={20} />
          <div>
            <strong>{filteredMountains.length}</strong>
            <span>Mapped mountains</span>
          </div>
        </div>
      </div>

      <div className="map-toolbar">
        <div className="map-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search mountain..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label="Filter by region"
        >
          <option value="all">All Regions</option>
          {regions.map((r) => (
            <option key={r} value={String(r)}>
              Region {r}
            </option>
          ))}
        </select>
      </div>

      <div className="mountain-map-container">
        <MapContainer
          center={[28.2, 85.5]}
          zoom={6}
          minZoom={4}
          maxZoom={13}
          scrollWheelZoom={true}
          zoomControl={false}
          className="peakrisk-leaflet-map"
        >
          <ZoomControl position="bottomright" />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredMountains.map((mountain) => (
            <Marker
              key={mountain.peakId}
              position={[
                Number(mountain.latitude),
                Number(mountain.longitude),
              ]}
              icon={mountainIcon}
            >
              <Popup>
                <div className="mountain-popup">
                  <h3>{mountain.peakName}</h3>
                  {mountain.peakName2 && (
                    <p className="popup-alias">{mountain.peakName2}</p>
                  )}
                  <div className="popup-detail">
                    <Mountain size={15} />
                    <span>
                      {mountain.heightM?.toLocaleString("en-IN")} m
                    </span>
                  </div>
                  <div className="popup-detail">
                    <MapPin size={15} />
                    <span>{mountain.location || "Location unavailable"}</span>
                  </div>
                  <div className="popup-detail">
                    <span>Region {mountain.region ?? "N/A"}</span>
                  </div>
                  <small>Peak ID: {mountain.peakId}</small>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="map-footer">
        Showing {filteredMountains.length} of {mappedMountains.length} mountains
        with verified coordinates.
      </div>
    </div>
  );
}
