
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import {
  getExpeditionYearStatistics,
  getSuccessfulExpeditionYearStatistics,
  getExpeditionSeasonStatistics,
  getExpeditionDeaths,
} from "../services/api";

const COLORS = ["#FFD700", "#FFC928", "#F5C542", "#E6B800"];

const chartTooltipStyle = {
  backgroundColor: "#38251b",
  border: "1px solid #b88a32",
  borderRadius: "10px",
  color: "#fff4d0",
};

// Handles different response field names from Spring Boot
function toRecords(data, countKeys = []) {
  if (!Array.isArray(data)) return [];

  return data
    .map((item) => {
      const year = Array.isArray(item)
        ? item[0]
        : item.year ?? item.expeditionYear;

      let count;

      if (Array.isArray(item)) {
        count = item[1];
      } else {
        for (const key of countKeys) {
          if (item[key] !== undefined && item[key] !== null) {
            count = item[key];
            break;
          }
        }
      }

      return {
        year: Number(year),
        count: Number(count),
      };
    })
    .filter(
      (item) =>
        Number.isFinite(item.year) &&
        Number.isFinite(item.count)
    );
}

function ExpeditionAnalytics() {
  const [yearData, setYearData] = useState([]);
  const [seasonData, setSeasonData] = useState([]);
  const [deaths, setDeaths] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [
          yearResponse,
          successResponse,
          seasonResponse,
          deathResponse,
        ] = await Promise.all([
          getExpeditionYearStatistics(),
          getSuccessfulExpeditionYearStatistics(),
          getExpeditionSeasonStatistics(),
          getExpeditionDeaths(),
        ]);

        // Total expeditions by year
        const totals = toRecords(yearResponse.data, [
          "expeditionCount",
          "count",
          "total",
        ]);

        // Successful expeditions by year
        const successful = toRecords(successResponse.data, [
          "successfulExpeditionCount",
          "successfulCount",
          "successfulExpeditions",
          "expeditionCount",
          "count",
          "total",
        ]);

        const successMap = new Map(
          successful.map((item) => [item.year, item.count])
        );

        const combined = totals
          .map((item) => {
            const successfulCount = successMap.get(item.year) ?? 0;

            return {
              year: item.year,
              total: item.count,
              successful: successfulCount,
              unsuccessful: Math.max(
                0,
                item.count - successfulCount
              ),
            };
          })
          .sort((a, b) => a.year - b.year);

        setYearData(combined);

        // Expeditions by season
        const seasons = Array.isArray(seasonResponse.data)
          ? seasonResponse.data
              .map((item) => {
                const season = Array.isArray(item)
                  ? item[0]
                  : item.season;

                let count;

                if (Array.isArray(item)) {
                  count = item[1];
                } else {
                  count =
                    item.expeditionCount ??
                    item.count ??
                    item.total ??
                    item.expeditions;
                }

                const seasonNames = {
                  1: "Spring",
                  2: "Summer",
                  3: "Autumn",
                  4: "Winter",
                };

                return {
                  season:
                    seasonNames[season] ?? `Season ${season}`,
                  expeditions: Number(count),
                };
              })
              .filter((item) =>
                Number.isFinite(item.expeditions)
              )
          : [];

        setSeasonData(seasons);

        // Death statistics
        setDeaths(deathResponse.data);

      } catch (err) {
        console.error("Expedition analytics error:", err);
        console.error("API response error:", err.response?.data);

        setError(
          "Unable to load expedition analytics. Please check the backend APIs."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="expedition-analytics">
        <p>Loading expedition analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="expedition-analytics">
        <p>{error}</p>
      </div>
    );
  }

  const totalExpeditions = yearData.reduce(
    (sum, item) => sum + item.total,
    0
  );

  return (
    <div className="expedition-analytics">

      {/* Page Heading */}
      <div className="explorer-heading">
        <div>
          <span className="analytics-eyebrow">
            HIMALAYAN DATA INTELLIGENCE
          </span>

          <h1>Expedition Analytics</h1>

          <p>
            Explore historical expedition trends,
            outcomes and seasonal patterns.
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      {deaths && (
        <div className="expedition-death-stats">

          <div className="detail-stat-card">
            <span>Total Expeditions</span>
            <h2>{totalExpeditions.toLocaleString("en-IN")}</h2>
          </div>

          <div className="detail-stat-card">
            <span>Member Deaths</span>
            <h2>
              {Number(deaths.memberDeaths).toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="detail-stat-card">
            <span>Hired Deaths</span>
            <h2>
              {Number(deaths.hiredDeaths).toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="detail-stat-card">
            <span>Total Deaths</span>
            <h2>
              {Number(deaths.totalDeaths).toLocaleString("en-IN")}
            </h2>
          </div>

        </div>
      )}

      {/* Charts */}
      <div className="expedition-chart-grid">

        {/* Expeditions by Year */}
        <div className="panel expedition-chart-panel">
          <h3>Expeditions by Year</h3>
          <p>Historical expedition activity over time</p>

          <div className="expedition-chart">
            {yearData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={yearData}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#59402d"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="year"
                    stroke="#c0a58b"
                    tick={{ fill: "#c0a58b", fontSize: 11 }}
                    minTickGap={25}
                  />

                  <YAxis
                    stroke="#c0a58b"
                    tick={{ fill: "#c0a58b" }}
                  />

                  <Tooltip contentStyle={chartTooltipStyle} />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Total Expeditions"
                    stroke="#FFD700"
                    strokeWidth={3}
                    dot={{
                      fill: "#FFD700",
                      stroke: "#FFD700",
                      r: 3,
                    }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p>No yearly expedition data available.</p>
            )}
          </div>
        </div>

        {/* Successful vs Unsuccessful */}
        <div className="panel expedition-chart-panel">
          <h3>Expedition Outcomes</h3>
          <p>Successful and unsuccessful expeditions by year</p>

          <div className="expedition-chart">
            {yearData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={yearData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#59402d"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="year"
                    stroke="#c0a58b"
                    tick={{ fill: "#c0a58b", fontSize: 11 }}
                    minTickGap={25}
                  />

                  <YAxis
                    stroke="#c0a58b"
                    tick={{ fill: "#c0a58b" }}
                  />

                  <Tooltip contentStyle={chartTooltipStyle} />

                  <Legend />

                  <Bar
                    dataKey="successful"
                    name="Successful"
                    fill="#FFD700"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="unsuccessful"
                    name="Unsuccessful"
                    fill="#BD6840"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p>No outcome data available.</p>
            )}
          </div>
        </div>

        {/* Seasonal Distribution */}
        <div className="panel expedition-chart-panel">
          <h3>Seasonal Distribution</h3>
          <p>Expeditions grouped by climbing season</p>

          <div className="expedition-chart">
            {seasonData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={seasonData}
                    dataKey="expeditions"
                    nameKey="season"
                    cx="50%"
                    cy="50%"
                    outerRadius={105}
                    paddingAngle={3}
                    label
                  >
                    {seasonData.map((entry, index) => (
                      <Cell
                        key={`season-${entry.season}`}
                        fill={COLORS[index % COLORS.length]}
                        stroke="#38251b"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>

                  <Tooltip contentStyle={chartTooltipStyle} />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p>No seasonal data available.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default ExpeditionAnalytics;