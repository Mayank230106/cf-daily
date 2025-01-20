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

  // Add click handler to redirect to the first link by default
  link.addEventListener('click', (e) => {
    e.preventDefault();
    // Call the function to handle the redirection
    redirectToNewLink();
  });

  // Append the elements
  newTab.appendChild(link);
  menuList.appendChild(newTab);
}

// New function for redirecting to a different link
function redirectToNewLink() {
  // Replace this URL with the new link you want
  window.open('https://codeforces.com/problemset/problem/2061/G', '_blank');
}

// Run when the page loads
addNewTab();

// Also run when the URL changes (for single-page app navigation)
const observer = new MutationObserver(() => {
  addNewTab();
});

// Start observing the document with the configured parameters
observer.observe(document.body, { childList: true, subtree: true });
