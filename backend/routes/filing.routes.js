const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  listFilings,
  getFiling,
  createFiling,
  updateFiling,
  deleteFiling,
  uploadDocument,
  downloadPdf,
} = require("../controllers/filing.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/", listFilings);
router.get("/:id", getFiling);

router.post(
  "/",
  [
    body("assessmentYear").notEmpty().withMessage("assessmentYear is required"),
    body("grossSalary").isFloat({ min: 0 }),
    body("regime").optional().isIn(["old", "new"]),
  ],
  validate,
  createFiling
);

router.patch("/:id", updateFiling);
router.delete("/:id", deleteFiling);

router.post("/:id/documents", upload.single("file"), uploadDocument);
router.get("/:id/pdf", downloadPdf);

module.exports = router;
