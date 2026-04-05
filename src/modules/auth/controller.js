const authService = require("./service");

const register = async (req, res) => {
  const result = await authService.register(req.validated.body);
  res.status(201).json(result);
};

const login = async (req, res) => {
  const result = await authService.login(req.validated.body);
  res.json(result);
};

module.exports = { register, login };
