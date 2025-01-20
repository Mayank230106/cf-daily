// Message listener for "DAILY" problem fetching
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getRandomProblem") {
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

          // Respond with the problem URL
          sendResponse({ url: problemUrl });
        } else {
          console.error("Failed to fetch Codeforces problems.");
        }
      })
      .catch(error => {
        console.error("Error fetching Codeforces problems:", error);
      });

    // Return true to indicate the response will be sent asynchronously
    return true;
  }
});
