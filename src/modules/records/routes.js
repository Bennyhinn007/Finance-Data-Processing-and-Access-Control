const router = require("express").Router();

const authorize = require("../../middleware/rbac");
const validate = require("../../middleware/validate");
const asyncHandler = require("../../utils/asyncHandler");
const controller = require("./controller");
const {
  recordCreateSchema,
  recordUpdateSchema,
  recordDeleteSchema,
  recordListSchema,
} = require("./validation");

router.get(
  "/",
  validate(recordListSchema),
  asyncHandler(controller.listRecords),
);
router.post(
  "/",
  authorize("admin", "analyst"),
  validate(recordCreateSchema),
  asyncHandler(controller.createRecord),
);
router.put(
  "/:id",
  authorize("admin", "analyst"),
  validate(recordUpdateSchema),
  asyncHandler(controller.updateRecord),
);
router.delete(
  "/:id",
  authorize("admin"),
  validate(recordDeleteSchema),
  asyncHandler(controller.deleteRecord),
);

module.exports = router;
