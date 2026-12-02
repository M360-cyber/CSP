import { io } from "socket.io-client";

// One shared socket connection for the whole app.
// Any page can `import socket from "../services/socket"` and
// listen for live events (device:update, device:new, device:delete).
const socket = io("http://localhost:5000", {
  autoConnect: true,
});

export default socket;
