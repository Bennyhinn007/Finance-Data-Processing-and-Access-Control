const usersService = require("./service");

const listUsers = async (_req, res) => {
  const users = await usersService.listUsers();
  res.json({ users });
};

const createUser = async (req, res) => {
  const user = await usersService.createUser(req.validated.body);
  res.status(201).json({ user });
};

const updateUserStatus = async (req, res) => {
  const user = await usersService.updateUserStatus(
    req.validated.params.id,
    req.validated.body.status,
  );
  res.json({ user });
};

module.exports = { listUsers, createUser, updateUserStatus };
