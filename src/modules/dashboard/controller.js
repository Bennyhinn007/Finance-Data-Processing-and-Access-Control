const dashboardService = require("./service");

const summary = async (_req, res) => {
  const data = await dashboardService.getSummary();
  res.json({ summary: data });
};

const categories = async (_req, res) => {
  const data = await dashboardService.getCategories();
  res.json({ categories: data });
};

const trends = async (_req, res) => {
  const data = await dashboardService.getTrends();
  res.json({ trends: data });
};

const recent = async (_req, res) => {
  const data = await dashboardService.getRecent();
  res.json({ records: data });
};

module.exports = { summary, categories, trends, recent };
