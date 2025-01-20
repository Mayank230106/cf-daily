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
  try {
    // Fetch the problemset API from Codeforces
    const response = await fetch('https://codeforces.com/api/problemset.problems');
    const data = await response.json();

    if (data.status === 'OK') {
      const problems = data.result.problems;

      // Pick a random problem
      const randomProblem = problems[Math.floor(Math.random() * problems.length)];
      const problemLink = `https://codeforces.com/problemset/problem/${randomProblem.contestId}/${randomProblem.index}`;
      
      // Redirect to the random problem
      window.open(problemLink, '_blank');
    } else {
      console.error('Failed to fetch problems from Codeforces:', data.comment);
    }
  } catch (error) {
    console.error('Error fetching random problem:', error);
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

