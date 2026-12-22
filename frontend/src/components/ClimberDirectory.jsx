
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import {
  Users,
  Search,
  Mountain,
  CalendarDays,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

function ClimberDirectory() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [mountain, setMountain] = useState("");
  const [filter, setFilter] = useState("all");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const pageSize = 20;

  useEffect(() => {
    const loadMembers = async () => {
      setLoading(true);
      setError("");

      try {
        let response;

        if (filter === "successful") {
          response = await api.get("/members/successful");
        } else if (filter === "deaths") {
          response = await api.get("/members/deaths");
        } else if (year.trim()) {
          response = await api.get(`/members/year/${year}`);
        } else if (mountain.trim()) {
          response = await api.get(
            `/members/mountain/${encodeURIComponent(mountain.trim())}`
          );
        } else {
          response = await api.get(
            `/members/page?page=${page}&size=${pageSize}`
          );
        }

        const data = response.data;

        if (Array.isArray(data)) {
          setMembers(data);
          setTotalElements(data.length);
          setTotalPages(Math.ceil(data.length / pageSize));
        } else {
          setMembers(data.content || []);
          setTotalElements(data.totalElements || 0);
          setTotalPages(data.totalPages || 0);
        }
      } catch (err) {
        console.error("Climber directory error:", err);
        setError(
          "Unable to load climber records. Please check the backend."
        );
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };

    loadMembers();
  }, [page, year, mountain, filter]);

  const displayedMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return members;

    return members.filter((member) => {
      const fullName =
        `${member.firstName || ""} ${member.lastName || ""}`.toLowerCase();

      return (
        fullName.includes(query) ||
        String(member.citizenship || "").toLowerCase().includes(query) ||
        String(member.peakId || "").toLowerCase().includes(query) ||
        String(member.expid || "").toLowerCase().includes(query)
      );
    });
  }, [members, search]);

  const changeFilter = (value) => {
    setFilter(value);
    setYear("");
    setMountain("");
    setSearch("");
    setPage(0);
  };

  const clearFilters = () => {
    setFilter("all");
    setYear("");
    setMountain("");
    setSearch("");
    setPage(0);
  };

  const getName = (member) => {
    return (
      `${member.firstName || ""} ${member.lastName || ""}`.trim() ||
      "Name unavailable"
    );
  };

  const getStatus = (member) => {
    if (member.death) return "Deceased";
    if (member.summitSuccess) return "Summited";
    return "No summit recorded";
  };

  const isFiltered = filter !== "all" || year || mountain;

  const visibleMembers = useMemo(() => {
    if (Array.isArray(members) && isFiltered) {
      const start = page * pageSize;
      return displayedMembers.slice(start, start + pageSize);
    }

    return displayedMembers;
  }, [displayedMembers, members, isFiltered, page]);

  return (
    <div className="climber-directory">

      {/* Heading */}
      <div className="explorer-heading">
        <div>
          <span className="analytics-eyebrow">
            HIMALAYAN CLIMBER INTELLIGENCE
          </span>

          <h1>Climber Directory</h1>

          <p>
            Explore historical climber records, summit achievements
            and expedition participation.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="climber-summary">
        <div className="climber-summary-card">
          <div className="climber-summary-icon">
            <Users size={21} />
          </div>
          <div>
            <span>Matching Records</span>
            <h2>{totalElements.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="climber-summary-card">
          <div className="climber-summary-icon">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Successful Climbers</span>
            <h2>
              {filter === "successful"
                ? totalElements.toLocaleString("en-IN")
                : "Explore"}
            </h2>
          </div>
        </div>

        <div className="climber-summary-card">
          <div className="climber-summary-icon">
            <UserX size={21} />
          </div>
          <div>
            <span>Death Records</span>
            <h2>
              {filter === "deaths"
                ? totalElements.toLocaleString("en-IN")
                : "Explore"}
            </h2>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="panel climber-filter-panel">
        <div className="climber-filter-heading">
          <div>
            <h3>Explore Climbers</h3>
            <p>Search and filter historical member records.</p>
          </div>
        </div>

        <div className="climber-filter-controls">
          <div className="climber-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, nationality, mountain or expedition..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <input
            type="number"
            placeholder="Year"
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setMountain("");
              setFilter("all");
              setPage(0);
            }}
          />

          <input
            type="text"
            placeholder="Mountain ID"
            value={mountain}
            onChange={(e) => {
              setMountain(e.target.value);
              setYear("");
              setFilter("all");
              setPage(0);
            }}
          />

          <button className="climber-clear-button" onClick={clearFilters}>
            Clear
          </button>
        </div>

        <div className="climber-filter-tabs">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => changeFilter("all")}
          >
            All Climbers
          </button>

          <button
            className={filter === "successful" ? "active" : ""}
            onClick={() => changeFilter("successful")}
          >
            Successful
          </button>

          <button
            className={filter === "deaths" ? "active" : ""}
            onClick={() => changeFilter("deaths")}
          >
            Death Records
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="panel climber-table-panel">
        <div className="climber-table-heading">
          <div>
            <h3>Historical Member Records</h3>
            <p>
              {totalElements.toLocaleString("en-IN")} matching records
            </p>
          </div>

          <span className="section-tag">HIMALAYAN DATABASE</span>
        </div>

        {loading ? (
          <div className="climber-message">
            <LoaderCircle className="climber-loader" size={24} />
            <p>Loading climber records...</p>
          </div>
        ) : error ? (
          <div className="climber-message">
            <p>{error}</p>
          </div>
        ) : visibleMembers.length === 0 ? (
          <div className="climber-message">
            <Users size={28} />
            <p>No matching climber records found.</p>
          </div>
        ) : (
          <>
            <div className="climber-table-wrapper">
              <table className="climber-table">
                <thead>
                  <tr>
                    <th>Climber</th>
                    <th>Nationality</th>
                    <th>Age</th>
                    <th>Mountain ID</th>
                    <th>Year</th>
                    <th>Gender</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleMembers.map((member, index) => (
                    <tr key={member.memberId || member.membid || index}>
                      <td>
                        <div className="climber-name-cell">
                          <div className="climber-avatar">
                            {getName(member).charAt(0).toUpperCase()}
                          </div>
                          <span>{getName(member)}</span>
                        </div>
                      </td>

                      <td>{member.citizenship || "—"}</td>
                      <td>{member.age ?? "—"}</td>
                      <td>{member.peakId || "—"}</td>
                      <td>{member.memberYear || "—"}</td>
                      <td>{member.sex || "—"}</td>

                      <td>
                        <span
                          className={`climber-status ${
                            member.death
                              ? "status-deceased"
                              : member.summitSuccess
                              ? "status-success"
                              : "status-other"
                          }`}
                        >
                          {getStatus(member)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="climber-pagination">
              <span>
                {isFiltered
                  ? `Showing ${Math.min(page * pageSize + 1, displayedMembers.length)}–${Math.min((page + 1) * pageSize, displayedMembers.length)} of ${displayedMembers.length}`
                  : `Page ${page + 1} of ${Math.max(totalPages, 1)}`}
              </span>

              <div>
                <button
                  disabled={page === 0}
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  disabled={
                    isFiltered
                      ? (page + 1) * pageSize >= displayedMembers.length
                      : page + 1 >= totalPages
                  }
                  onClick={() => setPage((current) => current + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


export default ClimberDirectory;
