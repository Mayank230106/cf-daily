// Function to get today's or next day's 6 AM timestamp
function getSixAMTimestamp() {
  const now = new Date();
  const sixAM = new Date(now);
  sixAM.setHours(6, 0, 0, 0);
  
  // If current time is past 6 AM, get next day's 6 AM
  if (now > sixAM) {
    sixAM.setDate(sixAM.getDate() + 1);
  }
  
  return sixAM.getTime();
}

// Function to fetch a random problem
function fetchRandomProblem() {
  // Get the timestamp of the next 6 AM
  const nextSixAM = getSixAMTimestamp();
  
  // Check if the daily problem is already fetched for today
  chrome.storage.local.get(["dailyProblem"], (result) => {
    const dailyProblem = result.dailyProblem;
    const currentTime = Date.now();

    // If no problem exists, or it's past the stored timestamp, fetch a new problem
    if (!dailyProblem || currentTime >= dailyProblem.timestamp) {
      // Fetch problems from Codeforces API
      fetch("https://codeforces.com/api/problemset.problems")
        .then((response) => response.json())
        .then((data) => {
          if (data.status === "OK") {
            const problems = data.result.problems;
            
            // Get today's date at 6 AM for consistent problem selection
            const today = new Date();
            today.setHours(6, 0, 0, 0);
            
            // Use the date as seed
            const seed = today.getDate() + 
                        (today.getMonth() + 1) * 31 + 
                        today.getFullYear() * 372;
            
            // Simple deterministic selection based on the seed
            const index = seed % problems.length;
            const problem = problems[index];

            // Construct the URL for the selected problem
            const problemUrl = `https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`;

            // Save the URL and timestamp for next 6 AM
            chrome.storage.local.set({
              dailyProblem: {
                url: problemUrl,
                timestamp: nextSixAM,
                index: index
              },
            });

            console.log("New daily problem set:", problemUrl);
          } else {
            console.error("Failed to fetch Codeforces problems.");
          }
        })
        .catch((error) => {
          console.error("Error fetching Codeforces problems:", error);
        });
    } else {
      console.log("Using existing daily problem until next 6 AM.");
    }
  });
}

// Function to get the daily problem
function getDailyProblem(sendResponse) {
  chrome.storage.local.get(["dailyProblem"], (result) => {
    const dailyProblem = result.dailyProblem;
    const currentTime = Date.now();

    if (!dailyProblem || currentTime >= dailyProblem.timestamp) {
      // If no problem is stored or we've passed the timestamp, fetch a new problem
      fetchRandomProblem();
      setTimeout(() => {
        chrome.storage.local.get(["dailyProblem"], (updatedResult) => {
          sendResponse({ url: updatedResult.dailyProblem.url });
        });
      }, 1000); // Give some time for fetchRandomProblem to save the new URL
    } else {
      // Return the existing daily problem
      sendResponse({ url: dailyProblem.url });
    }
  });

  // Required to indicate asynchronous response
  return true;
}

// Listener for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getRandomProblem") {
    getDailyProblem(sendResponse);
  }
});
