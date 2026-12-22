
import { useState } from "react";
import {
  BrainCircuit,
  Mountain,
  CalendarDays,
  Users,
  TentTree,
  TrendingUp,
  AlertCircle,
  LoaderCircle,
  RotateCcw,
  History,
  CheckCircle2,
  XCircle,
  Trash2,
} from "lucide-react";
import api from "../services/api";

function MLPrediction() {
  const initialForm = {
    year: "2025",
    season: "1",
    heightm: "",
    region: "1",
    open_status: "true",
    trekking: "false",
    total_members: "10",
    camps: "4",
  };

  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const seasonNames = {
    1: "Spring",
    2: "Summer",
    3: "Autumn",
    4: "Winter",
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleReset = () => {
    setForm(initialForm);
    setResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError("");

    const payload = {
      year: Number(form.year),
      season: Number(form.season),
      heightm: Number(form.heightm),
      region: Number(form.region),
      open_status: form.open_status === "true",
      trekking: form.trekking === "true",
      total_members: Number(form.total_members),
      camps: Number(form.camps),
    };

    try {
      const response = await api.post("/predictions/predict", payload);
      const prediction = response.data;

      setResult(prediction);

      const historyItem = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        inputs: {
          ...payload,
          seasonName: seasonNames[payload.season],
        },
        result: prediction,
      };

      setHistory((previous) => [historyItem, ...previous]);
    } catch (err) {
      console.error("Prediction error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to generate prediction. Please check that the backend and ML service are running."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatPercentage = (value) =>
    `${(Number(value) * 100).toFixed(2)}%`;

  const successPercent = result
    ? Math.min(100, Math.max(0, Number(result.success_probability) * 100))
    : 0;

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="ml-prediction-page">
      <div className="explorer-heading">
        <div>
          <span className="analytics-eyebrow">
            MACHINE LEARNING INTELLIGENCE
          </span>
          <h1>Expedition Predictions</h1>
          <p>
            Estimate historical expedition success probability using
            Himalayan expedition data.
          </p>
        </div>
      </div>

      <div className="ml-info-banner">
        <BrainCircuit size={22} />
        <div>
          <strong>AI-Powered Expedition Analysis</strong>
          <p>
            Enter expedition details to generate a model-based success
            probability estimate.
          </p>
        </div>
      </div>

      <div className="ml-prediction-layout">
        {/* Expedition Form */}
        <div className="panel ml-form-panel">
          <div className="ml-panel-heading">
            <div>
              <h3>Expedition Details</h3>
              <p>Provide the following information.</p>
            </div>
            <Mountain size={23} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="ml-form-grid">
              <div className="ml-field">
                <label>Expedition Year</label>
                <div className="ml-input-wrapper">
                  <CalendarDays size={17} />
                  <input
                    type="number"
                    name="year"
                    min="1900"
                    max="2100"
                    value={form.year}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="ml-field">
                <label>Climbing Season</label>
                <select
                  name="season"
                  value={form.season}
                  onChange={handleChange}
                >
                  <option value="1">Spring</option>
                  <option value="2">Summer</option>
                  <option value="3">Autumn</option>
                  <option value="4">Winter</option>
                </select>
              </div>

              <div className="ml-field">
                <label>Mountain Height (metres)</label>
                <div className="ml-input-wrapper">
                  <Mountain size={17} />
                  <input
                    type="number"
                    name="heightm"
                    min="1"
                    max="10000"
                    placeholder="e.g. 8849"
                    value={form.heightm}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="ml-field">
                <label>Himalayan Region</label>
                <select
                  name="region"
                  value={form.region}
                  onChange={handleChange}
                >
                  {Array.from({ length: 7 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      Region {i + 1}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ml-field">
                <label>Total Expedition Members</label>
                <div className="ml-input-wrapper">
                  <Users size={17} />
                  <input
                    type="number"
                    name="total_members"
                    min="1"
                    max="500"
                    value={form.total_members}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="ml-field">
                <label>Number of Camps</label>
                <div className="ml-input-wrapper">
                  <TentTree size={17} />
                  <input
                    type="number"
                    name="camps"
                    min="0"
                    max="50"
                    value={form.camps}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="ml-field">
                <label>Mountain Open Status</label>
                <select
                  name="open_status"
                  value={form.open_status}
                  onChange={handleChange}
                >
                  <option value="true">Open</option>
                  <option value="false">Not Open</option>
                </select>
              </div>

              <div className="ml-field">
                <label>Trekking Peak</label>
                <select
                  name="trekking"
                  value={form.trekking}
                  onChange={handleChange}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="ml-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="ml-form-actions">
              <button
                type="button"
                className="ml-reset-button"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                type="submit"
                className="ml-predict-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="ml-spin" size={18} />
                    Analysing...
                  </>
                ) : (
                  <>
                    <BrainCircuit size={18} />
                    Generate Prediction
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Prediction Results */}
        <div className="panel ml-result-panel">
          <div className="ml-panel-heading">
            <div>
              <h3>Prediction Results</h3>
              <p>Machine learning analysis output.</p>
            </div>
            <TrendingUp size={23} />
          </div>

          {!result ? (
            <div className="ml-empty-result">
              <div className="ml-empty-icon">
                <BrainCircuit size={38} />
              </div>
              <h3>Awaiting Prediction</h3>
              <p>
                Fill in the expedition details and generate a prediction
                to view the results here.
              </p>
            </div>
          ) : (
            <div className="ml-result-content">
              <div
                className={`ml-prediction-status ${
                  result.prediction
                    ? "prediction-success"
                    : "prediction-failure"
                }`}
              >
                <span>MODEL PREDICTION</span>
                <h2>
                  {result.prediction
                    ? "Success Predicted"
                    : "Failure Predicted"}
                </h2>
                <p>
                  {result.prediction
                    ? "The model estimates a higher probability of expedition success."
                    : "The model estimates a higher probability of expedition failure."}
                </p>
              </div>

              {/* Circular Probability Gauge */}
              <div className="ml-gauge-section">
                <div
                  className="ml-circular-gauge"
                  style={{
                    background: `conic-gradient(#e49a45 ${successPercent * 3.6}deg, #59402d 0deg)`,
                  }}
                >
                  <div className="ml-gauge-inner">
                    <strong>{successPercent.toFixed(1)}%</strong>
                    <span>Success</span>
                  </div>
                </div>
                <div className="ml-gauge-caption">
                  <h3>Success Probability</h3>
                  <p>Model-estimated probability</p>
                </div>
              </div>

              <div className="ml-probability-card">
                <div className="ml-probability-heading">
                  <span>Success Probability</span>
                  <strong>
                    {formatPercentage(result.success_probability)}
                  </strong>
                </div>
                <div className="ml-progress-track">
                  <div
                    className="ml-progress-success"
                    style={{ width: `${successPercent}%` }}
                  />
                </div>
              </div>

              <div className="ml-probability-card">
                <div className="ml-probability-heading">
                  <span>Failure Probability</span>
                  <strong>
                    {formatPercentage(result.failure_probability)}
                  </strong>
                </div>
                <div className="ml-progress-track">
                  <div
                    className="ml-progress-failure"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(result.failure_probability) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="ml-result-note">
                <AlertCircle size={17} />
                <p>
                  This is a statistical estimate based on historical
                  expedition data. It is not a guarantee of success or
                  a measure of actual climbing safety.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Prediction History */}
      <div className="panel ml-history-panel">
        <div className="ml-panel-heading">
          <div>
            <h3>
              <History size={19} /> Prediction History
            </h3>
            <p>Your previous predictions in this browser session.</p>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              className="ml-history-clear"
              onClick={clearHistory}
            >
              <Trash2 size={16} />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="ml-history-empty">
            <History size={30} />
            <p>No predictions yet. Your completed predictions will appear here.</p>
          </div>
        ) : (
          <div className="ml-history-list">
            {history.map((item) => (
              <div className="ml-history-item" key={item.id}>
                <div className="ml-history-main">
                  <div className="ml-history-icon">
                    {item.result.prediction ? (
                      <CheckCircle2 size={20} />
                    ) : (
                      <XCircle size={20} />
                    )}
                  </div>

                  <div>
                    <strong>
                      {item.inputs.heightm.toLocaleString("en-IN")} m Mountain
                    </strong>
                    <p>
                      {item.inputs.year} · {item.inputs.seasonName} · Region{" "}
                      {item.inputs.region}
                    </p>
                    <span>{item.date}</span>
                  </div>
                </div>

                <div className="ml-history-result">
                  <strong>
                    {formatPercentage(item.result.success_probability)}
                  </strong>
                  <span>Success probability</span>
                  <small>
                    {item.result.prediction ? "Success predicted" : "Failure predicted"}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MLPrediction;
