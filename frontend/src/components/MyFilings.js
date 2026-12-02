import React, { useEffect, useState } from "react";
import { filingApi, downloadFilingPdf } from "../api/client";

function MyFilings() {
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    filingApi
      .list()
      .then((data) => setFilings(data.filings))
      .catch((err) => setError(err.message || "Could not load filings"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this filing?")) return;
    await filingApi.remove(id);
    setFilings((prev) => prev.filter((f) => f.id !== id));
  };

  if (loading) return <div style={{ padding: "2rem" }}>Loading your filings...</div>;
  if (error) return <div style={{ padding: "2rem", color: "#a32d2d" }}>{error}</div>;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem" }}>
      <h1>My Filings</h1>
      {filings.length === 0 && <p>You haven't saved any filings yet.</p>}

      <div style={{ display: "grid", gap: "1rem" }}>
        {filings.map((f) => (
          <div
            key={f.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: 8,
              padding: "1rem 1.5rem",
              background: "#fff",
            }}
          >
            <h3 style={{ margin: "0 0 0.5rem" }}>
              AY {f.assessmentYear} — {f.regime === "old" ? "Old regime" : "New regime"}
            </h3>
            <p style={{ margin: "0.25rem 0" }}>Status: {f.status}</p>
            {f.computationSnapshot && (
              <p style={{ margin: "0.25rem 0", fontWeight: 600 }}>
                Estimated tax liability: ₹
                {f.computationSnapshot.totalTaxLiability.toLocaleString("en-IN")}
              </p>
            )}
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.75rem" }}>
              <button onClick={() => downloadFilingPdf(f.id, f.assessmentYear)}>
                Download PDF
              </button>
              <button onClick={() => handleDelete(f.id)} style={{ background: "#a32d2d" }}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyFilings;
