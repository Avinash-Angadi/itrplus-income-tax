import React, { useState } from "react";
import { taxApi, filingApi } from "../api/client";
import "./TaxCalculatorAppTaxCalculatorApp.css";

function TaxCalculatorApp() {
  const [form, setForm] = useState({
    grossSalary: "",
    otherIncome: "",
    homeLoanInterest: "",
    section80C: "",
    section80D: "",
    regime: "new",
  });
  const [result, setResult] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedFilingId, setSavedFilingId] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const asNumbers = () => ({
    grossSalary: parseFloat(form.grossSalary) || 0,
    otherIncome: parseFloat(form.otherIncome) || 0,
    homeLoanInterest: parseFloat(form.homeLoanInterest) || 0,
    section80C: parseFloat(form.section80C) || 0,
    section80D: parseFloat(form.section80D) || 0,
    regime: form.regime,
  });

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setSavedFilingId(null);
    try {
      const payload = asNumbers();
      const [calcRes, compareRes] = await Promise.all([
        taxApi.calculate(payload),
        taxApi.compareRegimes(payload),
      ]);
      setResult(calcRes.result);
      setComparison(compareRes.result);
    } catch (err) {
      setError(err.message || "Could not reach the tax engine. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFiling = async () => {
    setSaving(true);
    setError("");
    try {
      const payload = { assessmentYear: "2025-26", ...asNumbers() };
      const { filing } = await filingApi.create(payload);
      setSavedFilingId(filing.id);
    } catch (err) {
      setError(err.message || "Could not save this filing.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tax-calculator-app">
      <h1>Tax Calculator</h1>
      <p style={{ textAlign: "center", color: "#555" }}>
        Calculations run on the ITRPLUS backend (Node/Express), not in your browser.
      </p>

      <div className="tax-details-form">
        <h2>Enter your details</h2>
        <form onSubmit={handleCalculate}>
          <div>
            <label>Gross Salary (annual):</label>
            <input
              type="number"
              name="grossSalary"
              value={form.grossSalary}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label>Other Income (interest, rental, etc.):</label>
            <input
              type="number"
              name="otherIncome"
              value={form.otherIncome}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Home Loan Interest Paid (Section 24b, old regime only):</label>
            <input
              type="number"
              name="homeLoanInterest"
              value={form.homeLoanInterest}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Section 80C Investments (PPF/ELSS/LIC, old regime only):</label>
            <input
              type="number"
              name="section80C"
              value={form.section80C}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Section 80D Health Insurance Premium (old regime only):</label>
            <input
              type="number"
              name="section80D"
              value={form.section80D}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Regime to calculate:</label>
            <select name="regime" value={form.regime} onChange={handleChange}>
              <option value="new">New regime</option>
              <option value="old">Old regime</option>
            </select>
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Calculating..." : "Calculate Tax"}
          </button>
        </form>
      </div>

      {error && (
        <p style={{ color: "#a32d2d", textAlign: "center", fontWeight: 500 }}>{error}</p>
      )}

      {result && (
        <div className="tax-calculator">
          <h2>Result ({result.regime === "old" ? "Old regime" : "New regime"})</h2>
          <p>Gross Income: ₹{result.grossIncome.toLocaleString("en-IN")}</p>
          <p>Total Deductions: ₹{result.totalDeductions.toLocaleString("en-IN")}</p>
          <p>Taxable Income: ₹{result.taxableIncome.toLocaleString("en-IN")}</p>
          <p>Tax Before Rebate: ₹{result.taxBeforeRebate.toLocaleString("en-IN")}</p>
          <p>Section 87A Rebate: ₹{result.rebate87A.toLocaleString("en-IN")}</p>
          <p>Health &amp; Education Cess: ₹{result.healthAndEducationCess.toLocaleString("en-IN")}</p>
          <p style={{ fontWeight: 600 }}>
            Total Tax Liability: ₹{result.totalTaxLiability.toLocaleString("en-IN")}
          </p>
        </div>
      )}

      {comparison && (
        <div className="tax-optimization-suggestions">
          <h2>Old vs New Regime</h2>
          <p>Old regime liability: ₹{comparison.old.totalTaxLiability.toLocaleString("en-IN")}</p>
          <p>New regime liability: ₹{comparison.new.totalTaxLiability.toLocaleString("en-IN")}</p>
          <p style={{ fontWeight: 600 }}>
            Recommended: {comparison.recommended === "old" ? "Old regime" : "New regime"} saves
            you money based on the numbers entered.
          </p>
        </div>
      )}

      {result && (
        <div className="tax-summary">
          <h2>Save this as a filing</h2>
          {savedFilingId ? (
            <p>Saved. You can download the PDF summary from your Profile / Filings list.</p>
          ) : (
            <button onClick={handleSaveFiling} disabled={saving}>
              {saving ? "Saving..." : "Save Filing to my Account"}
            </button>
          )}
        </div>
      )}

      <div className="redirect-to-e-file">
        <h2>Proceed to E-Filing Portal</h2>
        <p>Once you're happy with the numbers, file your actual return here:</p>
        <a href="https://www.incometax.gov.in/iec/foportal/" target="_blank" rel="noopener noreferrer">
          <button>Proceed to E-Filing</button>
        </a>
      </div>
    </div>
  );
}

export default TaxCalculatorApp;
