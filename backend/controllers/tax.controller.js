const { computeTax, compareRegimes } = require("../utils/taxEngine");

function calculate(req, res, next) {
  try {
    const result = computeTax(req.body);
    res.json({ result });
  } catch (err) {
    next(err);
  }
}

function compare(req, res, next) {
  try {
    const result = compareRegimes(req.body);
    res.json({ result });
  } catch (err) {
    next(err);
  }
}

module.exports = { calculate, compare };
