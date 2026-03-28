const apiUrl = "http://localhost:3000";

// Load poll
async function loadPoll() {
  try {
    const res = await fetch(`${apiUrl}/poll`);
    const data = await res.json();

    const container = document.getElementById("poll");

    container.innerHTML = `
      <h3>${data.question}</h3>
      ${data.options.map(opt => `
        <div>
          <input type="radio" name="option" value="${opt.id}">
          ${opt.text}
        </div>
      `).join("")}
      <button id="voteBtn">Vote</button>
      <div id="results"></div>
    `;

    const voteBtn = document.getElementById("voteBtn");
    voteBtn.addEventListener("click", submitVote);

    // Show current results, but do NOT disable button yet
    await loadResults();

    // Only disable if localStorage says user already voted for this poll
    // For example, use poll question as key in localStorage
    const pollKey = `voted_${encodeURIComponent(data.question)}`;
    if (localStorage.getItem(pollKey)) {
      voteBtn.disabled = true;
    }
  } catch (err) {
    console.error("Error loading poll:", err);
  }
}

// Submit vote
async function submitVote() {
  const selected = document.querySelector("input[name='option']:checked");

  if (!selected) {
    alert("Select an option");
    return;
  }

  try {
    const res = await fetch(`${apiUrl}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId: Number(selected.value) })
    });

    const data = await res.json();

    if (res.status === 400) {
      alert(data.message); // "Already voted" from backend
      return;
    }

    // Mark as voted for this poll
    const pollKey = `voted_${encodeURIComponent(data.question || "current_poll")}`;
    localStorage.setItem(pollKey, "true");

    // Disable vote button
    document.getElementById("voteBtn").disabled = true;

    // Show updated results
    showResults(data.results);

    alert("Thank you for voting!");
  } catch (err) {
    console.error("Error submitting vote:", err);
  }
}

// Load current results
async function loadResults() {
  try {
    const res = await fetch(`${apiUrl}/results`);
    const data = await res.json();
    showResults(data);
  } catch (err) {
    console.error("Error loading results:", err);
  }
}

// Show results in UI
function showResults(results) {
  const resultsDiv = document.getElementById("results");

  resultsDiv.innerHTML = results.map(r => `
    <div>${r.text}: ${r.votes} votes (${r.percentage}%)</div>
  `).join("");
}

// Load poll on page start
window.onload = loadPoll;