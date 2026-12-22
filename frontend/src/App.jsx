
import { useEffect, useState } from "react";

import {
  getMountainCount,
  getExpeditionCount,
  getMemberCount,
  getExpeditionSuccessRate,
  getRegionStatistics,
} from "./services/api";

import {
  Mountain,
  LayoutDashboard,
  Compass,
  TrendingUp,
  Users,
  BrainCircuit,
  Map,
  Settings,
  Search,
  Bell,
  ArrowUpRight,
  Activity,
  Menu,
  GitCompareArrows,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import MountainExplorer from "./components/MountainExplorer";
import ExpeditionAnalytics from "./components/ExpeditionAnalytics";
import ClimberDirectory from "./components/ClimberDirectory";
import MountainMap from "./components/MountainMap";
import MLPrediction from "./components/MLPrediction";
import PeakComparison from "./components/PeakComparison";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  const [stats, setStats] = useState([
    { title: "Total Mountains", value: "...", icon: Mountain, note: "Loading..." },
    { title: "Expeditions", value: "...", icon: Compass, note: "Loading..." },
    { title: "Climbers", value: "...", icon: Users, note: "Loading..." },
    { title: "Success Rate", value: "...", icon: TrendingUp, note: "Loading..." },
  ]);

  const [regionData, setRegionData] = useState([]);
  const [loadingRegions, setLoadingRegions] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [mountains, expeditions, members, successRate] =
          await Promise.all([
            getMountainCount(),
            getExpeditionCount(),
            getMemberCount(),
            getExpeditionSuccessRate(),
          ]);

        setStats([
          {
            title: "Total Mountains",
            value: Number(mountains.data).toLocaleString("en-IN"),
            icon: Mountain,
            note: "Across 7 regions",
          },
          {
            title: "Expeditions",
            value: Number(expeditions.data).toLocaleString("en-IN"),
            icon: Compass,
            note: "Historical records",
          },
          {
            title: "Climbers",
            value: Number(members.data).toLocaleString("en-IN"),
            icon: Users,
            note: "Member records",
          },
          {
            title: "Success Rate",
            value: `${Number(successRate.data).toFixed(2)}%`,
            icon: TrendingUp,
            note: "Historical average",
          },
        ]);
      } catch (error) {
        console.error("Dashboard statistics error:", error);
      }
    };

    const loadRegionData = async () => {
      try {
        const response = await getRegionStatistics();
        const records = Array.isArray(response.data) ? response.data : [];

        const formattedData = records
          .map((item) => {
            const region = Array.isArray(item)
              ? item[0]
              : item.region ?? item.regionId ?? item.region_id;

            const count = Array.isArray(item)
              ? item[1]
              : item.mountains ??
                item.count ??
                item.mountainCount ??
                item.mountain_count;

            return {
              region: String(region).toLowerCase().includes("region")
                ? String(region)
                : `Region ${region}`,
              mountains: Number(count),
            };
          })
          .filter((item) => Number.isFinite(item.mountains));

        formattedData.sort((a, b) => {
          const numA = Number(a.region.replace("Region ", ""));
          const numB = Number(b.region.replace("Region ", ""));
          return numA - numB;
        });

        setRegionData(formattedData);
      } catch (error) {
        console.error("Regional statistics error:", error);
      } finally {
        setLoadingRegions(false);
      }
    };

    loadStats();
    loadRegionData();
  }, []);

  const renderDashboard = () => (
    <>
      {/* Welcome Section */}
      <div className="welcome-section">
        <div>
          <div className="eyebrow">
            <Activity size={15} /> EXPEDITION INTELLIGENCE
          </div>

          <h1>Dashboard Overview</h1>

          <p>
            Explore Himalayan expedition history, mountain statistics
            and climbing patterns.
          </p>
        </div>

        <div className="date-chip">
          Historical Database · 2025
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <span>{stat.title}</span>

                <div className="stat-icon">
                  <Icon size={20} />
                </div>
              </div>

              <h2>{stat.value}</h2>
              <div className="stat-note">{stat.note}</div>
            </div>
          );
        })}
      </div>

      {/* Regional Analytics Heading */}
      <div className="section-heading">
        <div>
          <h2>Mountain Distribution</h2>
          <p>
            Number of recorded mountains across Himalayan regions.
          </p>
        </div>

        <span className="section-tag">7 REGIONS</span>
      </div>

      {/* Analytics */}
      <div className="analytics-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Mountains by Region</h3>
              <p>Regional distribution of mountains</p>
            </div>

            <button className="more-button">
              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="chart-container">
            {loadingRegions ? (
              <p>Loading regional statistics...</p>
            ) : regionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={regionData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="mountainBarGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#F5C477" />
                      <stop offset="100%" stopColor="#BD6840" />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#59402d"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="region"
                    stroke="#c0a58b"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    stroke="#c0a58b"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#38251b",
                      border: "1px solid #59402d",
                      borderRadius: 10,
                      color: "#f7ebdd",
                    }}
                    labelStyle={{ color: "#f5c477" }}
                    itemStyle={{ color: "#f5c477" }}
                  />

                  <Bar
                    dataKey="mountains"
                    fill="url(#mountainBarGradient)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p>Unable to load regional statistics.</p>
            )}
          </div>
        </div>

        {/* PeakRisk Insights */}
        <div className="panel insight-panel">
          <div className="panel-heading">
            <div>
              <h3>PeakRisk Insights</h3>
              <p>Key observations from the dataset</p>
            </div>

            <div className="insight-icon">
              <BrainCircuit size={20} />
            </div>
          </div>

          <div className="insight-item">
            <span className="insight-number">01</span>
            <div>
              <strong>Largest region</strong>
              <p>Region 2 contains 137 recorded mountains.</p>
            </div>
          </div>

          <div className="insight-item">
            <span className="insight-number">02</span>
            <div>
              <strong>Expedition records</strong>
              <p>11,854 historical expedition records are available.</p>
            </div>
          </div>

          <div className="insight-item">
            <span className="insight-number">03</span>
            <div>
              <strong>Historical success rate</strong>
              <p>
                Approximately 56.39% of recorded expeditions were successful.
              </p>
            </div>
          </div>

          <div className="insight-footer">
            Based on historical Himalayan Database records.
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <span>© 2026 PeakRisk Analytics</span>
        <span>Historical insights · Data-driven exploration</span>
      </footer>
    </>
  );

  // Page Titles
  const pageTitles = {
    dashboard: "Dashboard",
    mountains: "Mountain Explorer",
    expeditions: "Expeditions",
    climbers: "Climbers",
    map: "Mountain Map",
    predictions: "ML Predictions",
    comparison: "Peak Comparison",
  };

  // Page Renderer
  const renderActivePage = () => {
    switch (activePage) {
      case "dashboard":
        return renderDashboard();

      case "mountains":
        return <MountainExplorer />;

      case "expeditions":
        return <ExpeditionAnalytics />;

      case "climbers":
        return <ClimberDirectory />;

      case "map":
        return <MountainMap />;

      case "predictions":
        return <MLPrediction />;

      case "comparison":
        return <PeakComparison />;

      default:
        return renderDashboard();
    }
  };

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Mountain size={25} />
          </div>

          <div>
            <h2>PeakRisk</h2>
            <span>HIMALAYAN ANALYTICS</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">

          <a
            href="#dashboard"
            className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
            onClick={() => setActivePage("dashboard")}
          >
            <LayoutDashboard size={19} /> Dashboard
          </a>

          <a
            href="#mountains"
            className={`nav-item ${activePage === "mountains" ? "active" : ""}`}
            onClick={() => setActivePage("mountains")}
          >
            <Mountain size={19} /> Mountain Explorer
          </a>

          <a
            href="#expeditions"
            className={`nav-item ${activePage === "expeditions" ? "active" : ""}`}
            onClick={() => setActivePage("expeditions")}
          >
            <Compass size={19} /> Expeditions
          </a>

          <a
            href="#climbers"
            className={`nav-item ${activePage === "climbers" ? "active" : ""}`}
            onClick={() => setActivePage("climbers")}
          >
            <Users size={19} /> Climbers
          </a>

          <a
            href="#map"
            className={`nav-item ${activePage === "map" ? "active" : ""}`}
            onClick={() => setActivePage("map")}
          >
            <Map size={19} /> Mountain Map
          </a>

          <a
            href="#predictions"
            className={`nav-item ${activePage === "predictions" ? "active" : ""}`}
            onClick={() => setActivePage("predictions")}
          >
            <BrainCircuit size={19} /> ML Predictions
          </a>

          <a
            href="#comparison"
            className={`nav-item ${activePage === "comparison" ? "active" : ""}`}
            onClick={() => setActivePage("comparison")}
          >
            <GitCompareArrows size={19} /> Peak Comparison
          </a>

        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item">
            <Settings size={19} /> Settings
          </a>

          <div className="sidebar-status">
            <span className="status-dot"></span>
            Analytics workspace
            <small>PeakRisk v1.0</small>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <Menu size={22} /> PeakRisk
          </div>

          <div className="breadcrumb">
            Workspace <span>/</span> {pageTitles[activePage] || "Dashboard"}
          </div>

          <div className="top-actions">
            <button className="icon-button">
              <Search size={19} />
            </button>

            <button className="icon-button">
              <Bell size={19} />
            </button>

            <div className="avatar">P</div>
          </div>
        </header>

        <section className="dashboard-content">
          {renderActivePage()}
        </section>
      </main>
    </div>
  );
}

export default App;
