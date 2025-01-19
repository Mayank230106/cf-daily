// Wait until the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    // Check if the user is on Codeforces
    if (window.location.hostname === "codeforces.com") {
      // Find the navigation bar
      const navBar = document.querySelector(".second-level-menu");
  
      if (navBar) {
        // Create a new tab
        const dailyTab = document.createElement("li");
        dailyTab.innerHTML = `<a href="#" id="cf-daily-tab">CF Daily</a>`;
        navBar.appendChild(dailyTab);
  
        // Add event listener to show daily problems
        dailyTab.addEventListener("click", (e) => {
          e.preventDefault();
  
          // Create and display the daily problems container
          const dailyContainer = document.createElement("div");
          dailyContainer.id = "cf-daily-container";
          dailyContainer.style.padding = "20px";
          dailyContainer.style.backgroundColor = "#f9f9f9";
  
          dailyContainer.innerHTML = `
            <h2>Daily Problem</h2>
            <p><strong>Problem:</strong> A + B Problem</p>
            <p><strong>Link:</strong> <a href="https://codeforces.com/problemset/problem/1/A" target="_blank">Click here</a></p>
          `;
  
          // Add to the page
          const mainContent = document.querySelector(".content");
          if (mainContent) {
            mainContent.innerHTML = ""; // Clear existing content
            mainContent.appendChild(dailyContainer);
          }
        });
      }
    }

  });
  console.log("Content script loaded on Codeforces.");

  