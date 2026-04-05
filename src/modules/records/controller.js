const recordsService = require("./service");

const listRecords = async (req, res) => {
  const records = await recordsService.listRecords(req.validated.query);
  res.json(records);
};

const createRecord = async (req, res) => {
  const record = await recordsService.createRecord(
    req.user.id,
    req.validated.body,
  );
  res.status(201).json({ record });
};

const updateRecord = async (req, res) => {
  const record = await recordsService.updateRecord(
    req.validated.params.id,
    req.validated.body,
  );
  res.json({ record });
};

const deleteRecord = async (req, res) => {
  const record = await recordsService.deleteRecord(req.validated.params.id);
  res.json({ record });
};

module.exports = { listRecords, createRecord, updateRecord, deleteRecord };
