// Function to add the CF Daily tab
function addNewTab() {
  const menuList = document.querySelector('.menu-list');
  if (!menuList) return;

  // Check if our tab already exists to avoid duplicates
  if (document.querySelector('.cf-daily-tab')) return;

  // Create new tab element
  const newTab = document.createElement('li');
  newTab.className = 'cf-daily-tab';

  // Create the link
  const link = document.createElement('a');
  link.href = '#';
  link.textContent = 'DAILY';

  // Style the new tab to match Codeforces design
  newTab.style.cssText = `
    display: inline-block;
    margin: 0;
    padding: 0;
  `;

  link.style.cssText = `
    display: inline-block;
    padding: 4px 0.75em;
    text-decoration: none;
    color: black;
    font-family: verdana, arial, sans-serif;
    font-weight: bold;
    font-size: 11px;
  `;

  // Add hover effect
  link.addEventListener('mouseover', () => {
    link.style.backgroundColor = '#e1e1e1';
  });

  link.addEventListener('mouseout', () => {
    link.style.backgroundColor = '';
  });

  // Add click handler to redirect to the daily problem
  link.addEventListener('click', (e) => {
    e.preventDefault();
    redirectToDailyProblem();
  });

  // Append the elements
  newTab.appendChild(link);
  menuList.appendChild(newTab);
}

// Function to get the start of the current day (6 AM)
function getStartOfDay() {
  const now = new Date();
  const sixAM = new Date(now);
  sixAM.setHours(6, 0, 0, 0);

  // If current time is before 6 AM, use 6 AM of the previous day
  if (now < sixAM) {
    sixAM.setDate(sixAM.getDate() - 1);
  }

  return sixAM.getTime();
}

// Function to redirect to the daily problem
async function redirectToDailyProblem() {
  try {
    // Fetch the selected range and tag from storage
    const { range, topic } = await chrome.storage.local.get(["range", "topic"]);

    // Default range if not set
    const minRating = range?.minRating || 800;
    const maxRating = range?.maxRating || 3500;
    const selectedTopic = topic || "";

    // Fetch the stored daily problem and its timestamp
    const { dailyProblem } = await chrome.storage.local.get(["dailyProblem"]);
    const currentTime = Date.now();
    const startOfDay = getStartOfDay();

    // Check if the stored problem is still valid (within the same 6 AM to 6 AM window)
    if (dailyProblem && dailyProblem.timestamp === startOfDay) {
      // Use the stored problem
      window.open(dailyProblem.url, "_blank");
      return;
    }

    // Fetch problems from Codeforces API
    const response = await fetch("https://codeforces.com/api/problemset.problems");
    const data = await response.json();

    if (data.status === "OK") {
      let problems = data.result.problems;

      // Filter problems by rating range
      problems = problems.filter(
        (problem) => problem.rating >= minRating && problem.rating <= maxRating
      );

      // Filter problems by tag (if a tag is selected)
      if (selectedTopic) {
        problems = problems.filter((problem) =>
          problem.tags.includes(selectedTopic.toLowerCase())
        );
      }

      if (problems.length === 0) {
        alert("No problems found matching the selected range and tag.");
        return;
      }

      // Use the start of the day as a seed for deterministic selection
      const seed = startOfDay;
      const index = seed % problems.length;
      const selectedProblem = problems[index];
      const problemUrl = `https://codeforces.com/contest/${selectedProblem.contestId}/problem/${selectedProblem.index}`;

      // Save the selected problem and its timestamp
      await chrome.storage.local.set({
        dailyProblem: {
          url: problemUrl,
          timestamp: startOfDay,
        },
      });

      // Open the selected problem in a new tab
      window.open(problemUrl, "_blank");
    } else {
      console.error("Failed to fetch Codeforces problems:", data.comment);
    }
  } catch (error) {
    console.error("Error fetching daily problem:", error);
  }
}

// Function to render the heatmap and streak counter
function renderHeatmapAndStreak(data) {
  const heatmapGrid = document.getElementById('heatmap-grid');
  const streakCounter = document.getElementById('streak-counter');

  // Clear existing heatmap cells
  heatmapGrid.innerHTML = '';

  // Generate heatmap cells for the past 30 days
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    cell.style.backgroundColor = getHeatmapColor(date, data);
    heatmapGrid.appendChild(cell);
  }

  // Update streak counter
  streakCounter.textContent = `Streak: ${calculateStreak(data)} days`;
}

// Function to get heatmap color based on activity
function getHeatmapColor(date, data) {
  const dateKey = date.toISOString().split('T')[0];
  const activity = data[dateKey];

  if (activity === 'daily') {
    return '#FFD700'; // Golden for daily problem solved
  } else if (activity === 'other') {
    return '#00FF00'; // Green for other problems solved
  } else {
    return '#CCCCCC'; // Grey for no activity
  }
}

// Function to calculate the streak
function calculateStreak(data) {
  const today = new Date();
  let streak = 0;

  while (streak < 30) {
    const dateKey = today.toISOString().split('T')[0];
    if (data[dateKey] === 'daily') {
      streak++;
      today.setDate(today.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// Fetch user activity data and render heatmap
chrome.runtime.sendMessage({ action: "getUserActivity" }, (response) => {
  if (response && response.data) {
    renderHeatmapAndStreak(response.data);
  }
});

// Run when the page loads
addNewTab();

// Also run when the URL changes (for single-page app navigation)
const observer = new MutationObserver(() => {
  addNewTab();
});

// Start observing the document with the configured parameters
observer.observe(document.body, { childList: true, subtree: true });