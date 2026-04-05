const router = require("express").Router();

const validate = require("../../middleware/validate");
const asyncHandler = require("../../utils/asyncHandler");
const controller = require("./controller");
const { requestSchema, loginSchema } = require("./validation");

router.post(
  "/register",
  validate(requestSchema),
  asyncHandler(controller.register),
);
router.post("/login", validate(loginSchema), asyncHandler(controller.login));

module.exports = router;
