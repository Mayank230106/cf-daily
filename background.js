// WebSocket code to subscribe to Codeforces updates
const socket = new WebSocket('wss://pubsub.codeforces.com/ws/your_parameters_here');

socket.onopen = function(event) {
  console.log("WebSocket connected", event);
};

socket.onerror = function(error) {
  console.error("WebSocket error", error);
};

socket.onclose = function(event) {
  console.log("WebSocket closed", event);
};
