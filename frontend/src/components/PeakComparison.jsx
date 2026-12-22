
import { useEffect, useId, useState } from "react";
import {
  Mountain,
  GitCompareArrows,
  Users,
  Trophy,
  Skull,
  TrendingUp,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

import api from "../services/api";

const isTrue = (value) =>
  value === true ||
  value === 1 ||
  value === "1" ||
  value === "true";

const getSuccessfulExpeditions = (expeditions = []) =>
  expeditions.filter((expedition) =>
    ["success1", "success2", "success3", "success4"].some((key) =>
      isTrue(expedition[key])
    )
  ).length;

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

// --------------------------------------------------
// 3D MOUNTAIN ROUTE VISUALIZATION
// --------------------------------------------------

function MountainRoute3D({ routes = [], mountainName }) {
  const uniqueId = useId().replace(/:/g, "");
  const colors = [
    "#e49a45",
    "#78b9c5",
    "#e87979",
    "#b4c779",
    "#bd91d5",
    "#f0c76a",
    "#6eb89a",
    "#e5a1c5",
  ];

  const routePaths = routes.map((route, index) => {
    const offset = (index % 5) * 13;

    return {
      route,
      startX: 65 + offset,
      endX: 245 - offset,
      midX: 155 + (index % 2 === 0 ? 20 : -20),
      startY: 190 - (index % 3) * 8,
      endY: 105 + (index % 4) * 8,
      color: colors[index % colors.length],
    };
  });

  const mountainShape =
    "M24 195 Q55 165 85 153 Q115 115 145 95 Q165 48 180 36 Q197 85 218 111 Q250 140 296 195 Q160 238 24 195Z";

  return (
    <div className="route-3d-card">
      <div className="route-3d-heading">
        <div>
          <h3>3D Route Visualization</h3>
          <p>Historical climbing routes · {mountainName}</p>
        </div>

        <span>{routes.length} Routes</span>
      </div>

      {routes.length > 0 ? (
        <>
          <div className="route-3d-scene">
            <svg
              viewBox="0 0 320 260"
              className="route-3d-svg"
              role="img"
              aria-label={`Illustrative 3D mountain and historical routes for ${mountainName}`}
            >
              <defs>
                <linearGradient
                  id={`mountainGradient-${uniqueId}`}
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#a58a68" />
                  <stop offset="48%" stopColor="#655344" />
                  <stop offset="100%" stopColor="#29251f" />
                </linearGradient>

                <radialGradient id={`peakGlow-${uniqueId}`}>
                  <stop
                    offset="0%"
                    stopColor="#f5c477"
                    stopOpacity=".65"
                  />
                  <stop
                    offset="100%"
                    stopColor="#f5c477"
                    stopOpacity="0"
                  />
                </radialGradient>

                <clipPath id={`mountainClip-${uniqueId}`}>
                  <path d={mountainShape} />
                </clipPath>
              </defs>

              {/* Mountain base */}
              <ellipse
                cx="160"
                cy="205"
                rx="145"
                ry="38"
                fill="#17231f"
                stroke="#78918a"
                strokeWidth="1.5"
              />

              {/* Main mountain */}
              <path
                d={mountainShape}
                fill={`url(#mountainGradient-${uniqueId})`}
                stroke="#c4a987"
                strokeWidth="1.5"
              />

              {/* Peak lighting */}
              <ellipse
                cx="178"
                cy="65"
                rx="45"
                ry="42"
                fill={`url(#peakGlow-${uniqueId})`}
              />

              {/* Topographic contour lines */}
              <g
                clipPath={`url(#mountainClip-${uniqueId})`}
                fill="none"
                stroke="#d4c2a8"
                strokeOpacity=".55"
              >
                {Array.from({ length: 13 }, (_, i) => (
                  <path
                    key={`contour-${i}`}
                    d={`M${12 + i * 3} ${105 + i * 9}
                    Q${90 + i * 2} ${55 + i * 8}
                    175 ${48 + i * 9}
                    Q${255 - i * 2} ${80 + i * 8}
                    ${310 - i * 2} ${105 + i * 9}`}
                    strokeWidth="1"
                  />
                ))}

                {Array.from({ length: 9 }, (_, i) => (
                  <path
                    key={`base-contour-${i}`}
                    d={`M${35 + i * 7} 185
                    Q${155 + i * 2} ${125 + i * 5}
                    ${285 - i * 5} 185`}
                    strokeWidth="1"
                  />
                ))}
              </g>

              {/* Mountain summit */}
              <path
                d="M160 36 L175 15 L190 38"
                fill="none"
                stroke="#f5e8d1"
                strokeWidth="2"
              />

              {/* Historical route paths */}
              {routePaths.map((item, index) => (
                <g key={`${item.route}-${index}`}>
                  <path
                    d={`M${item.startX} ${item.startY}
                    Q${item.midX - 45} ${item.startY - 35}
                    ${item.midX} ${item.startY - 55}
                    T${item.endX} ${item.endY}`}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeDasharray="5 3"
                  />

                  {/* Route marker */}
                  <circle
                    cx={item.endX}
                    cy={item.endY}
                    r="8"
                    fill={item.color}
                    stroke="#fff4e4"
                    strokeWidth="1.5"
                  />

                  <text
                    x={item.endX}
                    y={item.endY + 3}
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#211811"
                  >
                    {index + 1}
                  </text>
                </g>
              ))}

              <text
                x="160"
                y="249"
                textAnchor="middle"
                fill="#c0a58b"
                fontSize="9"
              >
                ILLUSTRATIVE 3D TERRAIN
              </text>
            </svg>
          </div>

          {/* Route legend */}
          <div className="route-3d-legend">
            {routePaths.map((item, index) => (
              <div
                className="route-3d-legend-item"
                key={`${item.route}-${index}`}
              >
                <span style={{ background: item.color }}>
                  {index + 1}
                </span>

                <p>{item.route}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="comparison-empty">
          No historical route information available.
        </p>
      )}

      <p className="route-3d-note">
        Terrain and climbing paths are illustrative, not GPS-tracked routes.
      </p>
    </div>
  );
}

// --------------------------------------------------
// MOUNTAIN STATISTICS
// --------------------------------------------------

function PeakStats({ mountain, expeditions, members }) {
  const totalExpeditions = expeditions.length;

  const successfulExpeditions =
    getSuccessfulExpeditions(expeditions);

  const successRate = totalExpeditions
    ? (successfulExpeditions / totalExpeditions) * 100
    : 0;

  const successfulMembers = members.filter((member) =>
    isTrue(member.summitSuccess)
  ).length;

  const memberDeaths = members.filter((member) =>
    isTrue(member.death)
  ).length;

  // Extract unique historical routes
  const routes = [
    ...new Set(
      expeditions
        .flatMap((expedition) => [
          expedition.route1,
          expedition.route2,
          expedition.route3,
          expedition.route4,
        ])
        .filter(
          (route) =>
            typeof route === "string" && route.trim() !== ""
        )
        .map((route) => route.trim())
    ),
  ].sort();

  // Year-wise expedition statistics
  const yearlyData = Object.values(
    expeditions.reduce((result, expedition) => {
      const year = expedition.expeditionYear;

      if (!year) return result;

      if (!result[year]) {
        result[year] = {
          year: String(year),
          expeditions: 0,
          successful: 0,
        };
      }

      result[year].expeditions += 1;

      if (
        ["success1", "success2", "success3", "success4"].some(
          (key) => isTrue(expedition[key])
        )
      ) {
        result[year].successful += 1;
      }

      return result;
    }, {})
  ).sort((a, b) => Number(a.year) - Number(b.year));

  const stats = [
    {
      label: "Total Expeditions",
      value: formatNumber(totalExpeditions),
      icon: Mountain,
    },
    {
      label: "Successful Expeditions",
      value: formatNumber(successfulExpeditions),
      icon: Trophy,
    },
    {
      label: "Expedition Success Rate",
      value: `${successRate.toFixed(2)}%`,
      icon: TrendingUp,
    },
    {
      label: "Total Climbers",
      value: formatNumber(members.length),
      icon: Users,
    },
    {
      label: "Successful Summits",
      value: formatNumber(successfulMembers),
      icon: Trophy,
    },
    {
      label: "Recorded Climber Deaths",
      value: formatNumber(memberDeaths),
      icon: Skull,
    },
  ];

  return (
    <div className="comparison-peak">
      {/* Mountain profile */}
      <div className="comparison-peak-header">
        <div>
          <span className="comparison-peak-label">
            MOUNTAIN PROFILE
          </span>

          <h2>{mountain.peakName}</h2>

          <p>{mountain.location || "Location not available"}</p>
        </div>

        <div className="comparison-height">
          <strong>{formatNumber(mountain.heightM)}</strong>
          <span>metres</span>
        </div>
      </div>

      {/* Mountain details */}
      <div className="comparison-details">
        <div>
          <span>Peak ID</span>
          <strong>{mountain.peakId}</strong>
        </div>

        <div>
          <span>Region</span>
          <strong>{mountain.region ?? "N/A"}</strong>
        </div>

        <div>
          <span>Open for climbing</span>
          <strong>{isTrue(mountain.openStatus) ? "Yes" : "No"}</strong>
        </div>

        <div>
          <span>Trekking peak</span>
          <strong>{isTrue(mountain.trekking) ? "Yes" : "No"}</strong>
        </div>
      </div>

      {/* Statistics */}
      <div className="comparison-stat-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="comparison-stat-card" key={stat.label}>
              <Icon size={19} />
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
          );
        })}
      </div>

      {/* 3D Mountain Routes */}
      <MountainRoute3D
        routes={routes}
        mountainName={mountain.peakName}
      />

      {/* Year-wise expedition chart */}
      <div className="comparison-chart-card">
        <h3>Year-wise Expedition History</h3>

        {yearlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={yearlyData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#59402d"
              />

              <XAxis
                dataKey="year"
                stroke="#c0a58b"
              />

              <YAxis
                allowDecimals={false}
                stroke="#c0a58b"
              />

              <Tooltip />
              <Legend />

              <Bar
                dataKey="expeditions"
                name="Total Expeditions"
                fill="#e49a45"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="successful"
                name="Successful Expeditions"
                fill="#78a879"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="comparison-empty">
            No expedition history available.
          </p>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN PEAK COMPARISON PAGE
// --------------------------------------------------

export default function PeakComparison() {
  const [mountains, setMountains] = useState([]);
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");

  const [firstData, setFirstData] = useState(null);
  const [secondData, setSecondData] = useState(null);

  const [loadingMountains, setLoadingMountains] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  // Load mountain list
  useEffect(() => {
    const loadMountains = async () => {
      try {
        const response = await api.get("/mountains");

        const data = Array.isArray(response.data)
          ? response.data
          : [];

        setMountains(data);

        if (data.length >= 2) {
          setFirstId(data[0].peakId);
          setSecondId(data[1].peakId);
        }
      } catch (err) {
        setError(
          "Unable to load mountain list. Please check the backend."
        );
      } finally {
        setLoadingMountains(false);
      }
    };

    loadMountains();
  }, []);

  // Load details for a selected mountain
  const loadPeak = async (peakId) => {
    const mountainResponse = await api.get(
      `/mountains/${peakId}`
    );

    const [expeditionResult, memberResult] =
      await Promise.allSettled([
        api.get(`/expeditions/mountain/${peakId}`),
        api.get(`/members/mountain/${peakId}`),
      ]);

    return {
      mountain: mountainResponse.data,

      expeditions:
        expeditionResult.status === "fulfilled" &&
        Array.isArray(expeditionResult.value.data)
          ? expeditionResult.value.data
          : [],

      members:
        memberResult.status === "fulfilled" &&
        Array.isArray(memberResult.value.data)
          ? memberResult.value.data
          : [],
    };
  };

  // Compare two mountains
  const compareMountains = async () => {
    if (!firstId || !secondId) {
      setError("Please select two mountains.");
      return;
    }

    if (firstId === secondId) {
      setError("Please select two different mountains.");
      return;
    }

    setComparing(true);
    setError("");
    setFirstData(null);
    setSecondData(null);

    try {
      const [first, second] = await Promise.all([
        loadPeak(firstId),
        loadPeak(secondId),
      ]);

      setFirstData(first);
      setSecondData(second);
    } catch (err) {
      setError(
        "Unable to compare these mountains. Please try again."
      );
    } finally {
      setComparing(false);
    }
  };

  if (loadingMountains) {
    return (
      <div className="comparison-loading">
        Loading mountains...
      </div>
    );
  }

  return (
    <div className="peak-comparison-page">
      {/* Page heading */}
      <div className="comparison-page-heading">
        <div>
          <span className="comparison-eyebrow">
            MOUNTAIN INTELLIGENCE
          </span>

          <h1>Peak Comparison</h1>

          <p>
            Compare Himalayan mountains using historical expedition data.
          </p>
        </div>

        <div className="comparison-heading-icon">
          <GitCompareArrows size={28} />
        </div>
      </div>

      {/* Mountain selectors */}
      <div className="comparison-selector-card">
        <div className="comparison-selector">
          <label htmlFor="first-mountain">
            First Mountain
          </label>

          <select
            id="first-mountain"
            value={firstId}
            onChange={(event) => setFirstId(event.target.value)}
          >
            {mountains.map((mountain) => (
              <option
                key={mountain.peakId}
                value={mountain.peakId}
              >
                {mountain.peakName} ({mountain.peakId})
              </option>
            ))}
          </select>
        </div>

        <div className="comparison-vs">VS</div>

        <div className="comparison-selector">
          <label htmlFor="second-mountain">
            Second Mountain
          </label>

          <select
            id="second-mountain"
            value={secondId}
            onChange={(event) => setSecondId(event.target.value)}
          >
            {mountains.map((mountain) => (
              <option
                key={mountain.peakId}
                value={mountain.peakId}
              >
                {mountain.peakName} ({mountain.peakId})
              </option>
            ))}
          </select>
        </div>

        <button
          className="comparison-button"
          onClick={compareMountains}
          disabled={comparing || !firstId || !secondId}
        >
          <GitCompareArrows size={17} />

          {comparing ? "Comparing..." : "Compare Peaks"}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="comparison-error">
          {error}
        </div>
      )}

      {/* Comparison results */}
      {firstData && secondData && (
        <>
          <div className="comparison-result-heading">
            <h2>Comparison Results</h2>

            <p>
              {firstData.mountain.peakName} vs{" "}
              {secondData.mountain.peakName}
            </p>
          </div>

          <div className="comparison-results-grid">
            <PeakStats {...firstData} />
            <PeakStats {...secondData} />
          </div>

          <div className="comparison-note">
            <strong>Data note:</strong> These figures represent
            recorded historical database entries. Missing records
            are not treated as zero-risk conditions. A recorded
            successful expedition does not guarantee future
            climbing safety.
          </div>
        </>
      )}

      {/* Initial placeholder */}
      {!firstData && !secondData && !error && (
        <div className="comparison-placeholder">
          <Mountain size={42} />

          <h3>Ready to compare?</h3>

          <p>
            Select two different mountains and click Compare Peaks.
          </p>
        </div>
      )}
    </div>
  );
}
