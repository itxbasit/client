import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const API_BASE = "https://my-app-itxbasit608-2avf4ym2.leapcell.dev/api"; // backend URL prefix

export default function App() {
  const [currencies, setCurrencies] = useState([]);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [amount, setAmount] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  // Load history from backend
  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch(`${API_BASE}/history`);
        const data = await res.json();
        setHistory(data.history || []);
      } catch (err) {
        console.error("Error fetching history", err);
      }
    }
    fetchHistory();
  }, []);

  // Fetch available currencies
  useEffect(() => {
    async function fetchCurrencies() {
      try {
        const res = await fetch(`${API_BASE}/codes`);
        const data = await res.json();
        setCurrencies(data.codes || []);
      } catch (err) {
        console.error("Error fetching currencies", err);
      }
    }
    fetchCurrencies();
  }, []);

  // Convert currency
  const handleConvert = async () => {
    if (!amount || isNaN(amount)) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/convert?base=${from}&target=${to}&amount=${amount}`
      );
      const data = await res.json();
      if (data.result !== undefined) {
        setResult(data.result);

        // update history from backend again
        const hRes = await fetch(`${API_BASE}/history`);
        const hData = await hRes.json();
        setHistory(hData.history || []);
      }
    } catch (err) {
      console.error("Conversion failed", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "480px" }}>
      <h2 className="text-center mb-4">Currency Converter</h2>

      <div className="mb-3">
        <label className="form-label">Amount</label>
        <input
          type="number"
          className="form-control"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="row mb-3">
        <div className="col">
          <label className="form-label">From</label>
          <select
            className="form-select"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="col">
          <label className="form-label">To</label>
          <select
            className="form-select"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        className="btn btn-primary w-100"
        onClick={handleConvert}
        disabled={loading}
      >
        {loading ? "Converting..." : "Convert"}
      </button>

      {result !== null && (
        <div className="alert alert-success mt-3 text-center">
          {amount} {from} = <strong>{result}</strong> {to}
        </div>
      )}

      <h5 className="mt-4">History</h5>
      <ul className="list-group">
        {history.map((h, i) => (
          <li key={i} className="list-group-item small">
            {h.amount} {h.base} → {h.result} {h.target} <br />
            <span className="text-muted">{new Date(h.date).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
