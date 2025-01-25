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

// Style the new tab to match the upper menu design
newTab.style.cssText = `
  display: inline-block;
  margin: 0;
  padding: 0;
  vertical-align: middle; /* Align vertically with other tabs */
  font-family: 'Cuprum', sans-serif !important; /* Match font family */
  float: left; /* Match float property */
  list-style: none; /* Remove list styling */
  margin-right: 1.2em; /* Match margin */
  padding-bottom: 1px; /* Match padding */
  position: relative; /* Match position */
  top: 5px; /* Match vertical offset */
`;

link.style.cssText = `
  display: inline-block;
  padding: 4px 0.5em; /* Match padding */
  text-decoration: none;
  color: black; /* Text color */
  font-weight: normal; /* Use normal font weight */
  font-size: 1.5rem; /* Match font size */
  line-height: 1; /* Match line height */
  font-family: 'Cuprum', sans-serif !important; /* Match font family */
`;

// Add hover effect
link.addEventListener('mouseover', () => {
  link.style.color = '#555'; /* Darker text color on hover */
});

link.addEventListener('mouseout', () => {
  link.style.color = 'black'; /* Revert to original text color */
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

// Function to check if the current problem is solved
function checkIfProblemSolved() {
  const solvedElement = document.querySelector('.verdict-accepted'); // Example selector for a solved problem
  if (solvedElement) {
    const problemUrl = window.location.href;
    chrome.runtime.sendMessage({ action: "checkIfDailyProblem", url: problemUrl }, (response) => {
      if (response && response.isDaily) {
        markProblemAsSolved(true); // Mark as daily problem solved
      } else {
        markProblemAsSolved(false); // Mark as other problem solved
      }
    });
  }
}

// Function to mark a problem as solved
async function markProblemAsSolved(isDaily) {
  const today = new Date().toISOString().split('T')[0];
  const { userActivity } = await chrome.storage.local.get(["userActivity"]);
  const updatedActivity = userActivity || {};

  // Update the activity for today
  updatedActivity[today] = isDaily ? 'daily' : 'other';

  // Save the updated activity
  await chrome.storage.local.set({ userActivity: updatedActivity });

  // Notify the popup to re-render the heatmap
  chrome.runtime.sendMessage({ action: "updateHeatmap" });
}

// Monitor the page for changes (e.g., when the verdict is updated)
const observer = new MutationObserver(() => {
  addNewTab(); // Ensure the CF Daily tab is added if the page changes
  checkIfProblemSolved(); // Check if the problem is solved
});

// Start observing the document with the configured parameters
observer.observe(document.body, { childList: true, subtree: true });

// Run when the page loads
addNewTab();
checkIfProblemSolved(); // Check if the problem is solved on initial load