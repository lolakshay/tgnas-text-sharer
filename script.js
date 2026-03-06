var roomIdDisplay = document.getElementById("room-id-display");
var connectionStatus = document.getElementById("connection-status");
var roomControls = document.querySelector(".room-controls");
var textarea = document.getElementById("user-input");
var previewBox = document.getElementById("preview-box");

var roleModal = document.getElementById("role-modal");
var btnSender = document.getElementById("btn-sender");
var btnReceiver = document.getElementById("btn-receiver");
var receiverSection = document.getElementById("receiver-section");
var modalJoinInput = document.getElementById("modal-join-input");
var modalJoinBtn = document.getElementById("modal-join-btn");
var copyRoomBtn = document.getElementById("copy-room-btn");
var copyPreviewBtn = document.getElementById("copy-preview-btn");
var roleButtons = document.getElementById("role-buttons");

// Using exactly same socket namespace as origin
const socket = io();

let currentRoom = null;

socket.on('connect', () => {
    connectionStatus.textContent = "Connected";
    connectionStatus.style.color = "green";
});

socket.on('disconnect', () => {
    connectionStatus.textContent = "Disconnected";
    connectionStatus.style.color = "red";
});

// Generate a simple random room code
function generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Join a room logic
function joinRoom(roomId, isCreator) {
    currentRoom = roomId;
    socket.emit('join_room', roomId);
    roomIdDisplay.textContent = `Room: ${roomId}`;
    connectionStatus.textContent = `Joined ${roomId}`;
    copyRoomBtn.classList.remove("hidden"); // Show copy room btn

    if (isCreator) {
        roomControls.style.backgroundColor = "#add8e6"; // light blue
    } else {
        roomControls.style.backgroundColor = "#90ee90"; // light green
    }

    // Clear out text boxes for new room
    textarea.value = "";
    previewBox.textContent = "";

    // Hide Modal
    roleModal.classList.add("hidden");
}

btnSender.addEventListener("click", () => {
    const newRoom = generateRoomCode();
    joinRoom(newRoom, true);
});

btnReceiver.addEventListener("click", () => {
    roleButtons.classList.add("hidden");
    receiverSection.classList.remove("hidden");
});

modalJoinBtn.addEventListener("click", () => {
    const roomId = modalJoinInput.value.trim().toUpperCase();
    if (roomId) {
        joinRoom(roomId, false);
    } else {
        alert("Please enter a room code.");
    }
});

// Copy Buttons
copyRoomBtn.addEventListener("click", () => {
    if (currentRoom) {
        navigator.clipboard.writeText(currentRoom);
        copyRoomBtn.textContent = "Copied!";
        setTimeout(() => copyRoomBtn.textContent = "Copy Room Code", 2000);
    }
});

copyPreviewBtn.addEventListener("click", () => {
    const text = previewBox.textContent;
    if (text) {
        navigator.clipboard.writeText(text);
        copyPreviewBtn.textContent = "Copied!";
        setTimeout(() => copyPreviewBtn.textContent = "Copy Preview", 2000);
    }
});

// When we type, emit the text to our room
textarea.addEventListener("input", () => {
    const text = textarea.value;
    if (currentRoom) {
        socket.emit('text_update', { roomId: currentRoom, text: text });
    }
});

// Listen for updates from other people in the room
socket.on('text_received', (text) => {
    previewBox.textContent = text;
});