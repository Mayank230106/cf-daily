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

// Function to redirect to the daily problem
async function redirectToDailyProblem() {
  try {
    const response = await chrome.runtime.sendMessage({ action: "getDailyProblem" });
    if (response && response.url) {
      window.open(response.url, "_blank");
    }
  } catch (error) {
    console.error("Error fetching daily problem:", error);
  }
}

// Function to render the heatmap and streak counter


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
