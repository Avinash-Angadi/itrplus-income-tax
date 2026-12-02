const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");
const { calculate, compare } = require("../controllers/tax.controller");

const router = express.Router();

const inputRules = [
  body("grossSalary").isFloat({ min: 0 }).withMessage("grossSalary must be a positive number"),
  body("otherIncome").optional().isFloat({ min: 0 }),
  body("homeLoanInterest").optional().isFloat({ min: 0 }),
  body("section80C").optional().isFloat({ min: 0 }),
  body("section80D").optional().isFloat({ min: 0 }),
  body("regime").optional().isIn(["old", "new"]),
];

// Both endpoints require login - tax computation is a core paid-tier feature,
// not a public/anonymous action, matching how the rest of the platform is gated.
router.post("/calculate", requireAuth, inputRules, validate, calculate);
router.post("/compare-regimes", requireAuth, inputRules, validate, compare);

module.exports = router;
