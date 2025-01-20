// WebSocket code to subscribe to Codeforces updates
const socket = new WebSocket('wss://pubsub.codeforces.com/ws/your_parameters_here');

socket.onopen = function(event) {
  console.log("WebSocket connected", event);
};

socket.onerror = function(error) {
  console.error("WebSocket error", error);
};

socket.onclose = function(event) {
  console.log("WebSocket closed", event);
};

socket.onmessage = function (message) {
  console.log("WebSocket message received", message.data);
};


// Message listener for "DAILY" problem fetching
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getRandomProblem") {
    // Fetch all Codeforces problems from the API
    fetch("https://codeforces.com/api/problemset.problems")
      .then(response => response.json())
      .then(data => {
        if (data.status === "OK") {
          const problems = data.result.problems;

          // Select a random problem
          const randomIndex = Math.floor(Math.random() * problems.length);
          const problem = problems[randomIndex];

          // Construct the URL for the selected problem
          const problemUrl = `https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`;

          // Open the random problem in a new tab
          chrome.tabs.create({ url: problemUrl });
        } else {
          console.error("Failed to fetch Codeforces problems.");
        }
      })
      .catch(error => {
        console.error("Error fetching Codeforces problems:", error);
      });
  }
});