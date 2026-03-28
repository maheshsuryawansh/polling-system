const express = require("express");
const router = express.Router();

const { getPoll, vote, getResults } = require("../controllers/pollController");

// Fetch poll question and options
router.get("/poll", getPoll);

// Submit a vote
router.post("/vote", vote);

// Get current results
router.get("/results", getResults);

module.exports = router;