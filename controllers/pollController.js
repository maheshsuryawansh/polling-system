const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "../data/pollData.json");

function readData() {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    console.error(err);
    return null;
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(err);
  }
}

function calculateResults(poll) {
  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
  return poll.options.map(opt => ({
    id: opt.id,
    text: opt.text,
    votes: opt.votes,
    percentage: totalVotes === 0 ? 0 : ((opt.votes / totalVotes) * 100).toFixed(2)
  }));
}

// Get poll
exports.getPoll = (req, res) => {
  const poll = readData();
  if (!poll) return res.status(500).json({ message: "Poll data not found" });
  res.json(poll);
};

// Vote
exports.vote = (req, res) => {
  const { optionId } = req.body;
  const poll = readData();
  if (!poll) return res.status(500).json({ message: "Poll data not found" });

  // Frontend handles multiple vote prevention (localStorage)
  const option = poll.options.find(o => o.id === optionId);
  if (!option) return res.status(400).json({ message: "Invalid option" });

  option.votes++;
  writeData(poll);

  res.json({
    message: "Vote recorded successfully",
    results: calculateResults(poll)
  });
};

// Results
exports.getResults = (req, res) => {
  const poll = readData();
  if (!poll) return res.status(500).json({ message: "Poll data not found" });
  res.json(calculateResults(poll));
};