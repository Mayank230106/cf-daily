// Function to render the heatmap and streak counter
function renderHeatmapAndStreak(data) {
  const heatmapGrid = document.getElementById('heatmap-grid');
  const streakCounter = document.getElementById('streak-counter');
  const heatmapLoading = document.getElementById('heatmap-loading');

  console.log("Rendering heatmap with data:", data); // Debugging

  // Hide loading spinner
  heatmapLoading.style.display = 'none';

  // Clear existing heatmap cells
  heatmapGrid.innerHTML = '';

  // Generate heatmap cells for the past 30 days
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateKey = date.toISOString().split('T')[0];
    const activity = data[dateKey] || 'none';

    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    cell.style.backgroundColor = getHeatmapColor(date, data);

    // Add tooltip
    cell.title = `Date: ${dateKey}\nActivity: ${activity === 'daily' ? 'Solved Daily Problem' : activity === 'other' ? 'Solved Other Problem' : 'No Activity'}`;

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

// Function to update the range status
function updateRangeStatus(minRating, maxRating) {
  const rangeStatus = document.getElementById('range-status');
  rangeStatus.textContent = `Current Range: ${minRating} - ${maxRating}`;
}

// Function to update the topic status
function updateTopicStatus(topic) {
  const topicStatus = document.getElementById('topic-status');
  topicStatus.textContent = `Current Topic: ${topic || "Random"}`;
}

// Function to populate the topic dropdown
function populateTopicDropdown(topics) {
  const topicDropdown = document.getElementById('topic');
  topics.forEach((topic) => {
    const option = document.createElement('option');
    option.value = topic;
    option.textContent = topic;
    topicDropdown.appendChild(option);
  });
}

// Fetch user activity data and render heatmap
chrome.runtime.sendMessage({ action: "getUserActivity" }, (response) => {
  console.log("User activity response:", response); // Debugging
  if (response && response.data) {
    renderHeatmapAndStreak(response.data);
  } else {
    console.error("Failed to fetch user activity data.");
    document.getElementById('heatmap-loading').textContent = "Failed to load heatmap. Please try again.";
  }
});

// Fetch current range and update UI
chrome.runtime.sendMessage({ action: "getRange" }, (response) => {
  if (response && response.range) {
    const { minRating, maxRating } = response.range;
    document.getElementById('min-rating').value = minRating;
    document.getElementById('max-rating').value = maxRating;
    updateRangeStatus(minRating, maxRating);
  } else {
    // If no range is set, use the default range
    document.getElementById('min-rating').value = 1300;
    document.getElementById('max-rating').value = 1800;
    updateRangeStatus(1300, 1800);
  }
});

// Fetch current topic and update UI
chrome.runtime.sendMessage({ action: "getTopic" }, (response) => {
  if (response && response.topic) {
    document.getElementById('topic').value = response.topic;
    updateTopicStatus(response.topic);
  } else {
    console.error("Failed to fetch topic data.");
  }
});

// Fetch topics from Codeforces and populate the dropdown
chrome.runtime.sendMessage({ action: "getTopics" }, (response) => {
  if (response && response.topics) {
    populateTopicDropdown(response.topics);
  } else {
    console.error("Failed to fetch topics.");
  }
});

// Handle range input submission
document.getElementById('set-range').addEventListener('click', () => {
  const minRating = parseInt(document.getElementById('min-rating').value, 10);
  const maxRating = parseInt(document.getElementById('max-rating').value, 10);

  if (minRating >= 800 && maxRating <= 3500 && minRating <= maxRating) {
    chrome.runtime.sendMessage({ action: "setRange", minRating, maxRating }, (response) => {
      if (response.success) {
        updateRangeStatus(minRating, maxRating);
        alert("Range updated successfully!");
      } else {
        alert("You can only change the range once per day.");
      }
    });
  } else {
    alert("Invalid range. Min rating must be >= 800, max rating must be <= 3500, and min <= max.");
  }
});

// Handle range reset
document.getElementById('reset-range').addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: "setRange", minRating: 1300, maxRating: 1800 }, (response) => {
    if (response.success) {
      updateRangeStatus(1300, 1800);
      document.getElementById('min-rating').value = 1300;
      document.getElementById('max-rating').value = 1800;
      alert("Range reset successfully!");
    } else {
      alert("You can only change the range once per day.");
    }
  });
});

// Handle topic input submission
document.getElementById('set-topic').addEventListener('click', () => {
  const topic = document.getElementById('topic').value;

  chrome.runtime.sendMessage({ action: "setTopic", topic }, (response) => {
    if (response.success) {
      updateTopicStatus(topic);
      alert("Topic updated successfully!");
    } else {
      alert("You can only change the topic once every 5 days.");
    }
  });
});

// Handle topic reset
document.getElementById('reset-topic').addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: "setTopic", topic: "" }, (response) => {
    if (response.success) {
      updateTopicStatus("");
      alert("Topic reset successfully!");
    } else {
      alert("You can only change the topic once every 5 days.");
    }
  });
});

// Listen for messages to update the heatmap
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "reloadHeatmap") {
    // Fetch the latest user activity and re-render the heatmap
    chrome.runtime.sendMessage({ action: "getUserActivity" }, (response) => {
      if (response && response.data) {
        renderHeatmapAndStreak(response.data);
      }
    });
  }
});