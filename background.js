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

// Function to fetch a random problem within the specified range and topic
async function fetchRandomProblem(minRating, maxRating, topic) {
  const nextSixAM = getSixAMTimestamp();

  // Use default range if no range is provided
  minRating = minRating || 1300;
  maxRating = maxRating || 1800;

  try {
    const response = await fetch("https://codeforces.com/api/problemset.problems");
    const data = await response.json();

    if (data.status === "OK") {
      let problems = data.result.problems.filter(
        (problem) => problem.rating >= minRating && problem.rating <= maxRating
      );

      if (topic) {
        problems = problems.filter((problem) =>
          problem.tags.includes(topic.toLowerCase())
        );
      }

      if (problems.length === 0) {
        console.error("No problems found in the specified range and topic.");
        return null;
      }

      const today = new Date();
      today.setHours(6, 0, 0, 0);
      const seed = today.getDate() + (today.getMonth() + 1) * 31 + today.getFullYear() * 372;
      const index = seed % problems.length;
      const problem = problems[index];
      const problemUrl = `https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`;

      // Save the daily problem and timestamp
      await chrome.storage.local.set({
        dailyProblem: {
          url: problemUrl,
          timestamp: nextSixAM,
        },
      });

      console.log("New daily problem set:", problemUrl);
      return problemUrl;
    } else {
      console.error("Failed to fetch Codeforces problems:", data.comment);
      return null;
    }
  } catch (error) {
    console.error("Error fetching Codeforces problems:", error);
    return null;
  }
}

// Function to get the daily problem
async function getDailyProblem(sendResponse) {
  const { dailyProblem, range, topic } = await chrome.storage.local.get(["dailyProblem", "range", "topic"]);
  const currentTime = Date.now();

  if (!dailyProblem || currentTime >= dailyProblem.timestamp) {
    // Fetch a new problem if no problem exists or the timestamp has expired
    const problemUrl = await fetchRandomProblem(range?.minRating, range?.maxRating, topic);
    if (problemUrl) {
      sendResponse({ url: problemUrl });
    } else {
      sendResponse({ error: "Failed to fetch a new problem." });
    }
  } else {
    // Use the existing daily problem
    sendResponse({ url: dailyProblem.url });
  }
}

// Function to get user activity data
function getUserActivity(sendResponse) {
  chrome.storage.local.get(["userActivity"], (result) => {
    const userActivity = result.userActivity || {};
    sendResponse({ data: userActivity });
  });
}

// Function to get the current range
// Function to get the current range
function getRange(sendResponse) {
  chrome.storage.local.get(["range"], (result) => {
    const range = result.range || { minRating: 1300, maxRating: 1800 }; // Default range
    sendResponse({ range });
  });
}
// Function to set the range
// Function to set the range
async function setRange(minRating, maxRating, sendResponse) {
  // Validate input
  if (
    typeof minRating !== "number" ||
    typeof maxRating !== "number" ||
    minRating < 800 ||
    maxRating > 3500 ||
    minRating > maxRating
  ) {
    sendResponse({ success: false, error: "Invalid range. Min rating must be >= 800, max rating must be <= 3500, and min <= max." });
    return;
  }

  // Get the last updated date
  const { rangeLastUpdated } = await chrome.storage.local.get(["rangeLastUpdated"]);
  const today = new Date().toDateString();

  // Check if the range was already updated today
  if (rangeLastUpdated === today) {
    sendResponse({ success: false, error: "You can only change the range once per day." });
    return;
  }

  // Save the new range and update the last updated date
  try {
    await chrome.storage.local.set({
      range: { minRating, maxRating },
      rangeLastUpdated: today,
    });
    sendResponse({ success: true });
  } catch (error) {
    console.error("Error saving range:", error);
    sendResponse({ success: false, error: "Failed to save range. Please try again." });
  }
}

// Function to get the current topic
function getTopic(sendResponse) {
  chrome.storage.local.get(["topic"], (result) => {
    const topic = result.topic || "";
    sendResponse({ topic });
  });
}

// Function to set the topic
async function setTopic(topic, sendResponse) {
  const { topicLastUpdated } = await chrome.storage.local.get(["topicLastUpdated"]);
  const today = new Date();
  const fiveDaysAgo = new Date(today);
  fiveDaysAgo.setDate(today.getDate() - 5);

  if (topicLastUpdated && new Date(topicLastUpdated) > fiveDaysAgo) {
    sendResponse({ success: false });
  } else {
    await chrome.storage.local.set({
      topic,
      topicLastUpdated: today.toISOString(),
    });
    sendResponse({ success: true });
  }
}

// Function to fetch topics from Codeforces
async function getTopics(sendResponse) {
  try {
    const response = await fetch("https://codeforces.com/api/problemset.problems");
    const data = await response.json();

    if (data.status === "OK") {
      const problems = data.result.problems;
      const topics = new Set();

      problems.forEach((problem) => {
        problem.tags.forEach((tag) => topics.add(tag));
      });

      sendResponse({ topics: Array.from(topics) });
    } else {
      console.error("Failed to fetch Codeforces problems:", data.comment);
      sendResponse({ topics: [] });
    }
  } catch (error) {
    console.error("Error fetching Codeforces problems:", error);
    sendResponse({ topics: [] });
  }
}

// Listener for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getDailyProblem") {
    getDailyProblem(sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "getUserActivity") {
    getUserActivity(sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "getRange") {
    getRange(sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "setRange") {
    setRange(message.minRating, message.maxRating, sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "getTopic") {
    getTopic(sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "setTopic") {
    setTopic(message.topic, sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "getTopics") {
    getTopics(sendResponse);
    return true; // Required for asynchronous response
  } else if (message.action === "checkIfDailyProblem") {
    chrome.storage.local.get(["dailyProblem"], (result) => {
      const dailyProblem = result.dailyProblem;
      const isDaily = dailyProblem && dailyProblem.url === message.url;
      sendResponse({ isDaily });
    });
    return true; // Required for asynchronous response
  } else if (message.action === "updateHeatmap") {
    // Notify the popup to re-render the heatmap
    chrome.runtime.sendMessage({ action: "reloadHeatmap" });
    sendResponse({ success: true });
    return true; // Required for asynchronous response
  }
});

// Initialize userActivity on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["userActivity"], (result) => {
    if (!result.userActivity) {
      chrome.storage.local.set({ userActivity: {} });
    }
  });
});