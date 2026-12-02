import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { filingApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import "./UserInfoForm.css";

function UserInfoForm() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    monthlySalary: "",
    otherIncome: "",
    homeLoanEMI: "",
    ppf: "",
    elss: "",
    healthInsurance: "",
    regime: "new",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Please log in first so we can save this to your account.");
      navigate("/login");
      return;
    }

    setSubmitting(true);
    try {
      const monthlySalary = parseFloat(formData.monthlySalary) || 0;
      const homeLoanEMI = parseFloat(formData.homeLoanEMI) || 0;

      const payload = {
        assessmentYear: "2025-26",
        grossSalary: monthlySalary * 12,
        otherIncome: parseFloat(formData.otherIncome) || 0,
        // EMI isn't the same as interest paid, but this form only collects
        // the total EMI, so we treat 40% of annual EMI as a reasonable proxy
        // for the interest component - flagged for a follow-up input if you
        // want an exact figure from the loan's amortization schedule.
        homeLoanInterest: Math.round(homeLoanEMI * 12 * 0.4),
        section80C: (parseFloat(formData.ppf) || 0) + (parseFloat(formData.elss) || 0),
        section80D: parseFloat(formData.healthInsurance) || 0,
        regime: formData.regime,
        tdsAlreadyPaid: 0,
      };

      const { filing } = await filingApi.create(payload);
      alert(
        `Saved. Estimated tax liability for ${filing.assessmentYear}: ₹${filing.computationSnapshot.totalTaxLiability.toLocaleString(
          "en-IN"
        )}`
      );
      navigate("/tax-calculator");
    } catch (err) {
      setError(err.message || "Failed to save data.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="user-info-form">
      <h2>Personal &amp; Financial Information</h2>
      <form onSubmit={handleSubmit} className="modern-form">
        <h4>Income Details <span>*</span></h4>
        <input
          name="monthlySalary"
          type="number"
          placeholder="Monthly Salary (enter 0 if none)"
          value={formData.monthlySalary}
          onChange={handleChange}
          required
        />
        <input
          name="otherIncome"
          type="number"
          placeholder="Other Income (Interest, Rental, etc.)"
          value={formData.otherIncome}
          onChange={handleChange}
        />

        <h4>Home Loan</h4>
        <input
          name="homeLoanEMI"
          type="number"
          placeholder="Home Loan EMI per month (enter 0 if none)"
          value={formData.homeLoanEMI}
          onChange={handleChange}
        />

        <h4>Tax-Saving Investments (old regime only)</h4>
        <input
          name="ppf"
          type="number"
          placeholder="PPF Contributions"
          value={formData.ppf}
          onChange={handleChange}
        />
        <input
          name="elss"
          type="number"
          placeholder="ELSS Investments"
          value={formData.elss}
          onChange={handleChange}
        />
        <input
          name="healthInsurance"
          type="number"
          placeholder="Health Insurance Premiums"
          value={formData.healthInsurance}
          onChange={handleChange}
        />

        <h4>Regime</h4>
        <select name="regime" value={formData.regime} onChange={handleChange}>
          <option value="new">New regime</option>
          <option value="old">Old regime</option>
        </select>

        {error && <p style={{ color: "#a32d2d" }}>{error}</p>}

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? "Saving..." : "Submit"}
        </button>
      </form>
    </section>
  );
}

export default UserInfoForm;
