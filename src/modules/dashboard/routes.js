const router = require("express").Router();

const authorize = require("../../middleware/rbac");
const asyncHandler = require("../../utils/asyncHandler");
const controller = require("./controller");

router.get("/summary", asyncHandler(controller.summary));
router.get(
  "/categories",
  authorize("analyst", "admin"),
  asyncHandler(controller.categories),
);
router.get(
  "/trends",
  authorize("analyst", "admin"),
  asyncHandler(controller.trends),
);
router.get("/recent", asyncHandler(controller.recent));

module.exports = router;
