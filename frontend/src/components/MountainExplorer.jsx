
import { useEffect, useState } from "react";
import {
  Mountain,
  Search,
  Filter,
  ArrowUpDown,
  MapPin,
  ArrowLeft,
  Ruler,
  Globe,
  CalendarDays,
  ShieldCheck,
  Footprints,
  Compass,
} from "lucide-react";
import api from "../services/api";

function MountainExplorer() {
  const [mountains, setMountains] = useState([]);
  const [selectedMountain, setSelectedMountain] = useState(null);
  const [expeditions, setExpeditions] = useState([]);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const loadMountains = async () => {
    setLoading(true);
    setError("");

    try {
      let response;

      if (search.trim()) {
        response = await api.get(
          `/mountains/search?name=${encodeURIComponent(search.trim())}`
        );
      } else if (region !== "all") {
        response = await api.get(`/mountains/region/${region}`);
      } else if (sort === "height") {
        response = await api.get("/mountains/sort-by-height");
      } else {
        response = await api.get("/mountains");
      }

      let data = Array.isArray(response.data) ? response.data : [];

      if (region !== "all" && search.trim()) {
        data = data.filter(
          (mountain) => String(mountain.region) === region
        );
      }

      if (sort === "height") {
        data.sort((a, b) => (b.heightM || 0) - (a.heightM || 0));
      }

      setMountains(data);
    } catch (err) {
      console.error("Mountain Explorer error:", err);
      setError("Unable to load mountains. Please check the backend.");
      setMountains([]);
    } finally {
      setLoading(false);
    }
  };

  const openMountain = async (mountain) => {
    setSelectedMountain(mountain);
    setExpeditions([]);
    setDetailLoading(true);

    try {
      const response = await api.get(
        `/expeditions/mountain/${encodeURIComponent(mountain.peakId)}`
      );
      setExpeditions(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Expedition details error:", err);
      setExpeditions([]);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMountains();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, region, sort]);

  if (selectedMountain) {
    const mountain = selectedMountain;

    const successfulExpeditions = expeditions.filter(
      (expedition) =>
        expedition.success1 ||
        expedition.success2 ||
        expedition.success3 ||
        expedition.success4
    ).length;

    return (
      <div className="mountain-explorer">
        <button
          className="mountain-back-button"
          onClick={() => setSelectedMountain(null)}
        >
          <ArrowLeft size={17} />
          Back to Mountain Explorer
        </button>

        <div className="mountain-detail-hero">
          <div className="detail-hero-content">
            <span className="mountain-region">
              HIMALAYAN DATABASE · REGION {mountain.region}
            </span>

            <h1>{mountain.peakName || "Unnamed Mountain"}</h1>

            <p>
              <MapPin size={16} />
              {mountain.location || "Location unavailable"}
            </p>
          </div>

          <div className="detail-hero-icon">
            <Mountain size={65} />
          </div>
        </div>

        <div className="mountain-detail-stats">
          <div className="detail-stat-card">
            <Ruler />
            <span>Elevation</span>
            <strong>
              {mountain.heightM
                ? `${Number(mountain.heightM).toLocaleString("en-IN")} m`
                : "Unavailable"}
            </strong>
            <small>Above sea level</small>
          </div>

          <div className="detail-stat-card">
            <Globe />
            <span>Region</span>
            <strong>{mountain.region ?? "N/A"}</strong>
            <small>Himalayan region code</small>
          </div>

          <div className="detail-stat-card">
            <Compass />
            <span>Expeditions</span>
            <strong>
              {detailLoading ? "..." : expeditions.length}
            </strong>
            <small>Historical records</small>
          </div>

          <div className="detail-stat-card">
            <ShieldCheck />
            <span>Successful</span>
            <strong>
              {detailLoading ? "..." : successfulExpeditions}
            </strong>
            <small>Successful expedition records</small>
          </div>
        </div>

        <div className="mountain-detail-section">
          <h2>Mountain Information</h2>

          <div className="mountain-info-grid">
            <div>
              <span>Peak ID</span>
              <strong>{mountain.peakId || "N/A"}</strong>
            </div>

            <div>
              <span>Mountain Name</span>
              <strong>{mountain.peakName || "N/A"}</strong>
            </div>

            <div>
              <span>Elevation (metres)</span>
              <strong>
                {mountain.heightM?.toLocaleString("en-IN") || "N/A"}
              </strong>
            </div>

            <div>
              <span>Elevation (feet)</span>
              <strong>
                {mountain.heightFt?.toLocaleString("en-IN") || "N/A"}
              </strong>
            </div>

            <div>
              <span>Location</span>
              <strong>{mountain.location || "N/A"}</strong>
            </div>

            <div>
              <span>Region</span>
              <strong>{mountain.region ?? "N/A"}</strong>
            </div>

            <div>
              <span>Open Status</span>
              <strong>
                {mountain.openStatus == null
                  ? "Unavailable"
                  : mountain.openStatus
                    ? "Open"
                    : "Closed"}
              </strong>
            </div>

            <div>
              <span>Trekking Status</span>
              <strong>
                {mountain.trekking == null
                  ? "Unavailable"
                  : mountain.trekking
                    ? "Available"
                    : "Not available"}
              </strong>
            </div>
          </div>
        </div>

        <div className="mountain-detail-section">
          <h2>
            <CalendarDays size={21} />
            Expedition History
          </h2>

          {detailLoading ? (
            <div className="explorer-message">
              Loading expedition history...
            </div>
          ) : expeditions.length === 0 ? (
            <div className="explorer-message">
              No expedition records found for this mountain.
            </div>
          ) : (
            <div className="expedition-table-wrapper">
              <table className="expedition-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Host</th>
                    <th>Season</th>
                    <th>Members</th>
                    <th>Summit Success</th>
                  </tr>
                </thead>

                <tbody>
                  {expeditions.map((item) => {
                    const successful =
                      item.success1 ||
                      item.success2 ||
                      item.success3 ||
                      item.success4;

                    return (
                      <tr key={item.expeditionId}>
                        <td>{item.expeditionYear || "N/A"}</td>
                        <td>{item.host || "N/A"}</td>
                        <td>{item.season ?? "N/A"}</td>
                        <td>{item.totalMembers ?? "N/A"}</td>
                        <td>
                          <span
                            className={
                              successful
                                ? "expedition-status success"
                                : "expedition-status unsuccessful"
                            }
                          >
                            {successful ? "Successful" : "Not recorded"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mountain-explorer">
      <div className="explorer-heading">
        <div>
          <div className="eyebrow">
            <Mountain size={15} /> HIMALAYAN DATABASE
          </div>

          <h1>Mountain Explorer</h1>
          <p>
            Discover and explore historical Himalayan mountain records.
          </p>
        </div>

        <div className="explorer-count">
          <Mountain size={20} />
          <span>{mountains.length} Mountains</span>
        </div>
      </div>

      <div className="explorer-filters">
        <div className="explorer-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search mountains by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="explorer-select">
          <Filter size={17} />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
          >
            <option value="all">All Regions</option>
            {[1, 2, 3, 4, 5, 6, 7].map((item) => (
              <option key={item} value={String(item)}>
                Region {item}
              </option>
            ))}
          </select>
        </div>

        <div className="explorer-select">
          <ArrowUpDown size={17} />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Default Order</option>
            <option value="height">Height: Highest First</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="explorer-message">Loading mountains...</div>
      ) : error ? (
        <div className="explorer-message error">{error}</div>
      ) : mountains.length === 0 ? (
        <div className="explorer-message">No mountains found.</div>
      ) : (
        <div className="mountain-grid">
          {mountains.map((item) => (
            <button
              type="button"
              className="mountain-card mountain-card-button"
              key={item.peakId}
              onClick={() => openMountain(item)}
            >
              <div className="mountain-card-icon">
                <Mountain size={25} />
              </div>

              <div className="mountain-card-content">
                <span className="mountain-region">
                  Region {item.region}
                </span>

                <h3>{item.peakName || "Unnamed Mountain"}</h3>

                <div className="mountain-location">
                  <MapPin size={14} />
                  {item.location || "Location unavailable"}
                </div>

                <div className="mountain-height">
                  <strong>
                    {item.heightM
                      ? `${Number(item.heightM).toLocaleString("en-IN")} m`
                      : "Height unavailable"}
                  </strong>

                  {item.heightFt && (
                    <span>
                      {Number(item.heightFt).toLocaleString("en-IN")} ft
                    </span>
                  )}
                </div>

                <span className="mountain-view-link">
                  View mountain details →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default MountainExplorer;
