// Function to get today's 6 AM timestamp
/*
function getSixAMTimestamp() {
  const now = new Date();
  // Set the time to 6 AM today
  now.setHours(6, 0, 0, 0);
  
  // If it's already past 6 AM today, set the next 6 AM as tomorrow
  if (now <= new Date()) {
    now.setDate(now.getDate() + 1);
  }
  
  return now.getTime(); // Return the timestamp (milliseconds)
}
*/

// Function to fetch a random problem
function fetchRandomProblem() {
  // Get the timestamp of the next 6 AM
  const nextSixAM = getSixAMTimestamp();

  // Check if the daily problem is already fetched for today
  chrome.storage.local.get(["dailyProblem"], (result) => {
    const dailyProblem = result.dailyProblem;
    const currentTime = Date.now();

    // If no problem exists, or it's time for the next day (6 AM), fetch a new problem
    if (!dailyProblem || currentTime >= dailyProblem.timestamp) {
      // Fetch problems from Codeforces API
      fetch("https://codeforces.com/api/problemset.problems")
        .then((response) => response.json())
        .then((data) => {
          if (data.status === "OK") {
            const problems = data.result.problems;

            // Select a random problem
            const randomIndex = Math.floor(Math.random() * problems.length);
            const problem = problems[randomIndex];

            // Construct the URL for the selected problem
            const problemUrl = `https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`;

            // Save the URL and timestamp for 6 AM (next day)
            chrome.storage.local.set({
              dailyProblem: {
                url: problemUrl,
                timestamp: nextSixAM, // Set timestamp to next 6 AM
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
      // Use the existing problem if it's within the same 6 AM to 6 AM cycle
      console.log("Using existing daily problem.");
    }
  });
}



// Function to get the daily problem
function getDailyProblem(sendResponse) {
  chrome.storage.local.get(["dailyProblem"], (result) => {
    const dailyProblem = result.dailyProblem;
    const currentTime = Date.now();
    const oneDay = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    if (!dailyProblem || currentTime - dailyProblem.timestamp > oneDay) {
      // If no problem is stored or 24 hours have passed, fetch a new problem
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
