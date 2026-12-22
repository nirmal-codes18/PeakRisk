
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
  Compass,
  TrendingUp,
  Users,
  Activity,
  Skull,
  Footprints,
} from "lucide-react";
import {
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
} from "recharts";
import api from "../services/api";

const isTrue = (value) =>
  value === true || value === 1 || value === "1" || value === "true";

const isSuccessful = (expedition) =>
  isTrue(expedition.success1) ||
  isTrue(expedition.success2) ||
  isTrue(expedition.success3) ||
  isTrue(expedition.success4);

const seasonName = (season) => {
  const seasons = {
    1: "Spring",
    2: "Summer",
    3: "Autumn",
    4: "Winter",
  };

  return seasons[season] || "N/A";
};

function MountainExplorer() {
  const [mountains, setMountains] = useState([]);
  const [selectedMountain, setSelectedMountain] = useState(null);
  const [expeditions, setExpeditions] = useState([]);
  const [members, setMembers] = useState([]);
  const [membersAvailable, setMembersAvailable] = useState(false);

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
    setMembers([]);
    setMembersAvailable(false);
    setDetailLoading(true);

    const [expeditionResult, memberResult] = await Promise.allSettled([
      api.get(
        `/expeditions/mountain/${encodeURIComponent(mountain.peakId)}`
      ),
      api.get(
        `/members/mountain/${encodeURIComponent(mountain.peakId)}`
      ),
    ]);

    if (expeditionResult.status === "fulfilled") {
      setExpeditions(
        Array.isArray(expeditionResult.value.data)
          ? expeditionResult.value.data
          : []
      );
    } else {
      console.error(
        "Expedition details error:",
        expeditionResult.reason
      );
      setExpeditions([]);
    }

    if (memberResult.status === "fulfilled") {
      setMembers(
        Array.isArray(memberResult.value.data)
          ? memberResult.value.data
          : []
      );
      setMembersAvailable(true);
    } else {
      console.error("Member details error:", memberResult.reason);
      setMembers([]);
      setMembersAvailable(false);
    }

    setDetailLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMountains();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, region, sort]);

  if (selectedMountain) {
    const mountain = selectedMountain;

    const successfulExpeditions = expeditions.filter(isSuccessful);
    const unsuccessfulExpeditions =
      expeditions.length - successfulExpeditions.length;

    const successRate =
      expeditions.length > 0
        ? (successfulExpeditions.length / expeditions.length) * 100
        : 0;

    const successfulSummits = members.filter((member) =>
      isTrue(member.summitSuccess)
    ).length;

    const memberDeaths = members.filter((member) =>
      isTrue(member.death)
    ).length;

    const totalMembers = members.length;

    const yearlyMap = {};

    expeditions.forEach((item) => {
      const year = item.expeditionYear;

      if (!year) return;

      if (!yearlyMap[year]) {
        yearlyMap[year] = {
          year: Number(year),
          expeditions: 0,
          successful: 0,
          unsuccessful: 0,
        };
      }

      yearlyMap[year].expeditions += 1;

      if (isSuccessful(item)) {
        yearlyMap[year].successful += 1;
      } else {
        yearlyMap[year].unsuccessful += 1;
      }
    });

    const yearlyData = Object.values(yearlyMap).sort(
      (a, b) => a.year - b.year
    );

    const outcomeData = [
      {
        name: "Successful",
        value: successfulExpeditions.length,
      },
      {
        name: "No recorded success",
        value: unsuccessfulExpeditions,
      },
    ];

    const seasonMap = {};

    expeditions.forEach((item) => {
      const name = seasonName(item.season);

      seasonMap[name] = (seasonMap[name] || 0) + 1;
    });

    const seasonData = Object.entries(seasonMap).map(
      ([name, count]) => ({
        season: name,
        expeditions: count,
      })
    );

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

        {/* Mountain overview */}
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
            <strong>{detailLoading ? "..." : expeditions.length}</strong>
            <small>Historical records</small>
          </div>

          <div className="detail-stat-card">
            <ShieldCheck />
            <span>Successful</span>
            <strong>
              {detailLoading ? "..." : successfulExpeditions.length}
            </strong>
            <small>Successful expedition records</small>
          </div>
        </div>

        {/* Mountain Intelligence */}
        <div className="mountain-intelligence-heading">
          <div>
            <span className="eyebrow">
              <Activity size={15} /> HISTORICAL DATA ANALYSIS
            </span>
            <h2>Mountain Intelligence</h2>
            <p>
              Historical expedition and climber statistics for this mountain.
            </p>
          </div>
        </div>

        {detailLoading ? (
          <div className="explorer-message">
            Calculating mountain intelligence...
          </div>
        ) : (
          <>
            <div className="mountain-intelligence-grid">
              <div className="intelligence-card">
                <div className="intelligence-card-icon">
                  <TrendingUp />
                </div>
                <span>Expedition Success Rate</span>
                <strong>
                  {expeditions.length > 0
                    ? `${successRate.toFixed(2)}%`
                    : "N/A"}
                </strong>
                <small>
                  {successfulExpeditions.length} successful out of{" "}
                  {expeditions.length} expeditions
                </small>
              </div>

              <div className="intelligence-card">
                <div className="intelligence-card-icon">
                  <Activity />
                </div>
                <span>Unsuccessful Records</span>
                <strong>{unsuccessfulExpeditions}</strong>
                <small>
                  Expeditions without a recorded summit success
                </small>
              </div>

              <div className="intelligence-card">
                <div className="intelligence-card-icon">
                  <Users />
                </div>
                <span>Recorded Climbers</span>
                <strong>
                  {membersAvailable ? totalMembers.toLocaleString("en-IN") : "N/A"}
                </strong>
                <small>Member records for this mountain</small>
              </div>

              <div className="intelligence-card">
                <div className="intelligence-card-icon">
                  <Skull />
                </div>
                <span>Recorded Member Deaths</span>
                <strong>
                  {membersAvailable ? memberDeaths.toLocaleString("en-IN") : "N/A"}
                </strong>
                <small>
                  {membersAvailable
                    ? "Deaths recorded in member records"
                    : "Member statistics unavailable"}
                </small>
              </div>
            </div>

            <div className="mountain-intelligence-grid secondary">
              <div className="intelligence-card">
                <div className="intelligence-card-icon">
                  <ShieldCheck />
                </div>
                <span>Successful Member Summits</span>
                <strong>
                  {membersAvailable
                    ? successfulSummits.toLocaleString("en-IN")
                    : "N/A"}
                </strong>
                <small>Members with recorded summit success</small>
              </div>

              <div className="intelligence-card">
                <div className="intelligence-card-icon">
                  <Footprints />
                </div>
                <span>Summit Participation Rate</span>
                <strong>
                  {membersAvailable && totalMembers > 0
                    ? `${((successfulSummits / totalMembers) * 100).toFixed(2)}%`
                    : "N/A"}
                </strong>
                <small>Successful members among recorded members</small>
              </div>
            </div>

            {/* Expedition outcome chart */}
            <div className="mountain-chart-grid">
              <div className="mountain-chart-card">
                <div className="mountain-chart-heading">
                  <div>
                    <h3>Expedition Outcomes</h3>
                    <p>Historical success and other recorded outcomes</p>
                  </div>
                  <Activity size={20} />
                </div>

                {expeditions.length === 0 ? (
                  <div className="explorer-message">
                    No expedition data available for this chart.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={outcomeData}
                      margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#59402d"
                      />
                      <XAxis
                        dataKey="name"
                        stroke="#c0a58b"
                        tick={{ fill: "#c0a58b", fontSize: 11 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        stroke="#c0a58b"
                        tick={{ fill: "#c0a58b", fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#2b1d16",
                          border: "1px solid #59402d",
                          borderRadius: "10px",
                          color: "#f7ebdd",
                        }}
                      />
                      <Bar
                        dataKey="value"
                        name="Expeditions"
                        fill="#e49a45"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="mountain-chart-card">
                <div className="mountain-chart-heading">
                  <div>
                    <h3>Season Distribution</h3>
                    <p>Expedition records by climbing season</p>
                  </div>
                  <CalendarDays size={20} />
                </div>

                {seasonData.length === 0 ? (
                  <div className="explorer-message">
                    No season data available.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={seasonData}
                      margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#59402d"
                      />
                      <XAxis
                        dataKey="season"
                        stroke="#c0a58b"
                        tick={{ fill: "#c0a58b", fontSize: 11 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        stroke="#c0a58b"
                        tick={{ fill: "#c0a58b", fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#2b1d16",
                          border: "1px solid #59402d",
                          borderRadius: "10px",
                          color: "#f7ebdd",
                        }}
                      />
                      <Bar
                        dataKey="expeditions"
                        name="Expeditions"
                        fill="#bd6840"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Historical timeline */}
            <div className="mountain-chart-card mountain-timeline-card">
              <div className="mountain-chart-heading">
                <div>
                  <h3>Historical Expedition Timeline</h3>
                  <p>
                    Year-wise comparison of recorded expedition outcomes
                  </p>
                </div>
                <TrendingUp size={20} />
              </div>

              {yearlyData.length === 0 ? (
                <div className="explorer-message">
                  No year-wise expedition data available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart
                    data={yearlyData}
                    margin={{ top: 15, right: 20, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#59402d"
                    />
                    <XAxis
                      dataKey="year"
                      stroke="#c0a58b"
                      tick={{ fill: "#c0a58b", fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      stroke="#c0a58b"
                      tick={{ fill: "#c0a58b", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#2b1d16",
                        border: "1px solid #59402d",
                        borderRadius: "10px",
                        color: "#f7ebdd",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expeditions"
                      name="Total Expeditions"
                      stroke="#e49a45"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="successful"
                      name="Successful"
                      stroke="#8dbb83"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="unsuccessful"
                      name="No recorded success"
                      stroke="#bd6840"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </>
        )}

        {/* Mountain information */}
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
                  : isTrue(mountain.openStatus)
                    ? "Open"
                    : "Closed"}
              </strong>
            </div>

            <div>
              <span>Trekking Status</span>
              <strong>
                {mountain.trekking == null
                  ? "Unavailable"
                  : isTrue(mountain.trekking)
                    ? "Available"
                    : "Not available"}
              </strong>
            </div>
          </div>
        </div>

        {/* Expedition history table */}
        <div className="mountain-detail-section">
          <h2>
            <CalendarDays size={21} />
            Expedition History
          </h2>

          {expeditions.length === 0 ? (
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
                    const successful = isSuccessful(item);

                    return (
                      <tr key={item.expeditionId}>
                        <td>{item.expeditionYear || "N/A"}</td>
                        <td>{item.host || "N/A"}</td>
                        <td>{seasonName(item.season)}</td>
                        <td>{item.totalMembers ?? "N/A"}</td>
                        <td>
                          <span
                            className={
                              successful
                                ? "expedition-status success"
                                : "expedition-status unsuccessful"
                            }
                          >
                            {successful ? "Successful" : "No recorded success"}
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
