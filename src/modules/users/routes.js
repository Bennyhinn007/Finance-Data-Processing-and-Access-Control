const router = require("express").Router();

const validate = require("../../middleware/validate");
const asyncHandler = require("../../utils/asyncHandler");
const authorize = require("../../middleware/rbac");
const controller = require("./controller");
const { userCreateSchema, userStatusSchema } = require("./validation");

router.get("/", authorize("admin"), asyncHandler(controller.listUsers));
router.post(
  "/",
  authorize("admin"),
  validate(userCreateSchema),
  asyncHandler(controller.createUser),
);
router.patch(
  "/:id/status",
  authorize("admin"),
  validate(userStatusSchema),
  asyncHandler(controller.updateUserStatus),
);

module.exports = router;
