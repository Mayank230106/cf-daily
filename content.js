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
  newTab.style.cssText = 
    `display: inline-block;
    margin: 0;
    padding: 0;`;
  
  link.style.cssText = 
    `display: inline-block;
    padding: 4px 0.75em;
    text-decoration: none;
    color: black;
    font-family: verdana, arial, sans-serif;
    font-weight: bold;
    font-size: 11px;`;

  // Add hover effect
  link.addEventListener('mouseover', () => {
    link.style.backgroundColor = '#e1e1e1';
  });
  
  link.addEventListener('mouseout', () => {
    link.style.backgroundColor = '';
  });

  // Add click handler to redirect to a random problem
  link.addEventListener('click', (e) => {
    e.preventDefault();
    redirectToRandomProblem();
  });

  // Append the elements
  newTab.appendChild(link);
  menuList.appendChild(newTab);
}

// Function to fetch and redirect to a random problem
async function redirectToRandomProblem() {
  const getSixAMTimestamp = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST offset in milliseconds
    const istNow = new Date(now.getTime() + istOffset);

    // Set the time to 6 AM IST
    istNow.setUTCHours(6, 0, 0, 0);

    // If current time is past 6 AM IST, move to the next day
    if (now > istNow) {
      istNow.setDate(istNow.getDate() + 1);
    }

    return istNow.getTime() - istOffset; // Convert back to local timezone
  };

  const getStartOfDay = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST offset in milliseconds
    const istNow = new Date(now.getTime() + istOffset);

    // Set time to 6 AM IST of today
    istNow.setUTCHours(6, 0, 0, 0);

    return istNow.getTime() - istOffset; // Convert back to local timezone
  };

  try {
    // Retrieve stored problem and timestamp
    const storedData = JSON.parse(localStorage.getItem("dailyProblem"));
    const currentTime = Date.now();
    const startOfDay = getStartOfDay();
    const nextSixAM = getSixAMTimestamp();

    if (!storedData || storedData.timestamp !== startOfDay) {
      // If no stored problem or timestamp doesn't match today, fetch a new one
      const response = await fetch("https://codeforces.com/api/problemset.problems");
      const data = await response.json();

      if (data.status === "OK") {
        const problems = data.result.problems;

        // Use the date (start of the day) as a seed for deterministic selection
        const seed = startOfDay; // Unique timestamp for the day
        const index = seed % problems.length;

        const selectedProblem = problems[index];
        const problemLink = `https://codeforces.com/problemset/problem/${selectedProblem.contestId}/${selectedProblem.index}`;

        // Save the problem and the start of day timestamp
        localStorage.setItem(
          "dailyProblem",
          JSON.stringify({ url: problemLink, timestamp: startOfDay })
        );

        console.log("New daily problem set:", problemLink);
        window.open(problemLink, "_blank");
      } else {
        console.error("Failed to fetch problems from Codeforces:", data.comment);
      }
    } else {
      // Use the stored problem
      console.log("Using stored daily problem:", storedData.url);
      window.open(storedData.url, "_blank");
    }
  } catch (error) {
    console.error("Error fetching random problem:", error);
  }
}


// Run when the page loads
addNewTab();

// Also run when the URL changes (for single-page app navigation)
const observer = new MutationObserver(() => {
  addNewTab();
});

// Start observing the document with the configured parameters
observer.observe(document.body, { childList: true, subtree: true });

