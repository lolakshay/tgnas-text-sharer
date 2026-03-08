var roomIdDisplay = document.getElementById("room-id-display");
var connectionStatus = document.getElementById("connection-status");
var roomControls = document.querySelector(".room-controls");
var textarea = document.getElementById("user-input");
var inputBoxWrapper = textarea.parentElement; // The .input-wrapper containing the textarea
var previewBox = document.getElementById("preview-box");
var watermark = document.getElementById("role-watermark");

var roleModal = document.getElementById("role-modal");
var btnSender = document.getElementById("btn-sender");
var btnReceiver = document.getElementById("btn-receiver");
var receiverSection = document.getElementById("receiver-section");
var modalJoinInput = document.getElementById("modal-join-input");
var modalJoinBtn = document.getElementById("modal-join-btn");
var copyRoomBtn = document.getElementById("copy-room-btn");
var copyPreviewBtn = document.getElementById("copy-preview-btn");
var roleButtons = document.getElementById("role-buttons");
var downloadAllBtn = document.getElementById("download-all-btn");
var btnUpload = document.getElementById("btn-upload");
var btnClear = document.getElementById("btn-clear");
var fileInput = document.getElementById("file-input");

// Using exactly same socket namespace as origin
const socket = io();

let currentRoom = null;
let isSender = false;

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
    isSender = isCreator;
    socket.emit('join_room', roomId);
    roomIdDisplay.textContent = `Room: ${roomId}`;
    connectionStatus.textContent = `Joined ${roomId}`;
    copyRoomBtn.classList.remove("hidden"); // Show copy room btn

    if (isCreator) {
        roomControls.style.background = "linear-gradient(90deg, rgba(234, 245, 238, 0.8), rgba(209, 229, 216, 0.8))"; // Forest sender gradient
        if (watermark) {
            watermark.textContent = "SENDER";
            watermark.style.color = "var(--forest-deep)";
        }
        document.body.classList.remove('theme-desert');
        document.body.classList.add('theme-forest');
    } else {
        roomControls.style.background = "linear-gradient(90deg, rgba(255, 246, 229, 0.8), rgba(244, 230, 200, 0.8))"; // Receiver warm sand
        if (watermark) {
            watermark.textContent = "RECEIVER";
            watermark.style.color = "var(--desert-acacia)";
        }
        document.body.classList.remove('theme-forest');
        document.body.classList.add('theme-desert');
    }

    // Clear out text boxes for new room
    textarea.value = "";
    previewBox.innerHTML = ""; // Reset HTML entirely to clear out images too

    // Remove existing sender grid if it exists
    let oldSenderGrid = document.getElementById('sender-image-grid');
    if (oldSenderGrid) oldSenderGrid.remove();

    // Create an image grid container inside the sender (left) box
    let senderImageGrid = document.createElement('div');
    senderImageGrid.className = 'image-grid';
    senderImageGrid.id = 'sender-image-grid';
    inputBoxWrapper.appendChild(senderImageGrid);

    // Create an image grid container inside the receiver (right) preview box
    let receiverImageGrid = document.createElement('div');
    receiverImageGrid.className = 'image-grid';
    receiverImageGrid.id = 'receiver-image-grid';
    previewBox.appendChild(receiverImageGrid);

    // Hide Download All button
    if (downloadAllBtn) {
        downloadAllBtn.classList.add("hidden");
    }

    // Hide Modal
    roleModal.classList.add("hidden");

    // Enable left side buttons assuming they will wait for connection
    btnUpload.disabled = false;
    btnClear.disabled = false;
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

if (downloadAllBtn) {
    downloadAllBtn.addEventListener("click", () => {
        const images = document.querySelectorAll('.preview-img');
        if (images.length === 0) return;

        // Loop through and download each
        images.forEach((img, index) => {
            setTimeout(() => {
                const a = document.createElement('a');
                a.href = img.src;
                a.download = `tgnas-shared-image-${Date.now()}-${index}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }, index * 300); // Stagger downloads to avoid blocking
        });
    });
}

copyPreviewBtn.addEventListener("click", () => {
    // Only copy the text nodes, not the images
    let text = "";
    previewBox.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
            text += node.textContent;
        }
    });

    if (text) {
        navigator.clipboard.writeText(text);
        const originalHTML = copyPreviewBtn.innerHTML;
        // Swap to checkmark icon
        copyPreviewBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        setTimeout(() => copyPreviewBtn.innerHTML = originalHTML, 2000);
    }
});

// Typing indicator state
let typingTimer;
const typingDelay = 1000;

// When we type, emit the text to our room
textarea.addEventListener("input", () => {
    const text = textarea.value;
    if (currentRoom) {
        socket.emit('text_update', { roomId: currentRoom, text: text });

        // Handle Typing indicator broadcast
        socket.emit('user_typing', { roomId: currentRoom });

        clearTimeout(typingTimer);
        typingTimer = setTimeout(() => {
            socket.emit('user_stopped_typing', { roomId: currentRoom });
        }, typingDelay);
    }
});

// Listen for paste events specifically for file/image handling
window.addEventListener("paste", function (e) {
    if (!currentRoom || textarea.disabled) return;

    if (e.clipboardData && e.clipboardData.items) {
        let items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            // Check if it's a file (could be image, pdf, etc)
            if (items[i].kind === 'file') {
                let blob = items[i].getAsFile();
                if (!blob) continue;

                let reader = new FileReader();
                reader.onload = function (event) {
                    let base64Data = event.target.result;
                    let uniqueId = `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
                    let fileType = blob.type || "unknown";
                    let fileName = blob.name || `Pasted File`;

                    // Handle true images directly via grid
                    if (fileType.includes("image")) {
                        renderFileInGrid(base64Data, 'sender-image-grid', uniqueId, fileType, fileName);
                        socket.emit('image_update', { roomId: currentRoom, imageBuffer: base64Data, id: uniqueId, fileType, fileName });
                    } else {
                        // It's a non-image file, also send it
                        renderFileInGrid(base64Data, 'sender-image-grid', uniqueId, fileType, fileName);
                        socket.emit('image_update', { roomId: currentRoom, imageBuffer: base64Data, id: uniqueId, fileType, fileName });
                    }
                };
                reader.readAsDataURL(blob);

                // Prevent the image/file from also pasting into the textarea as text data
                e.preventDefault();
            }
        }
    }
});

// --- New Core Handlers ---

// Upload Button Logic
btnUpload.addEventListener("click", () => {
    if (!currentRoom || textarea.disabled) return;
    fileInput.click();
});

fileInput.addEventListener("change", (e) => {
    if (!currentRoom || textarea.disabled) return;
    const files = e.target.files;

    Array.from(files).forEach(file => {
        let reader = new FileReader();
        let fileType = file.type || "unknown";
        let fileName = file.name || "Uploaded File";

        reader.onload = function (event) {
            let base64Data = event.target.result;
            let uniqueId = `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

            renderFileInGrid(base64Data, 'sender-image-grid', uniqueId, fileType, fileName);
            socket.emit('image_update', { roomId: currentRoom, imageBuffer: base64Data, id: uniqueId, fileType, fileName });
        };
        reader.readAsDataURL(file);
    });

    // Reset input so you can select the same file again if needed
    fileInput.value = '';
});

// Clear Room Logic
btnClear.addEventListener("click", () => {
    if (!currentRoom || textarea.disabled) return;

    // Clear own side
    textarea.value = "";
    document.getElementById('sender-image-grid').innerHTML = "";
    document.getElementById('receiver-image-grid').innerHTML = "";

    // Tell peer to clear
    socket.emit('clear_room', { roomId: currentRoom });

    // Reset our emit for text
    socket.emit('text_update', { roomId: currentRoom, text: "" });
});

// Function to safely create and append files to a specific grid
function renderFileInGrid(dataUrl, targetGridId, uniqueId = null, fileType = "image/png", fileName = "Shared File") {
    let grid = document.getElementById(targetGridId);
    if (!grid) return; // Silent fail if grid not found

    if (!uniqueId) uniqueId = `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Create container
    const container = document.createElement('div');
    container.className = 'image-container file-container'; // Reuse image-container for grid layout
    container.id = uniqueId;

    let displayElement;

    // Check if it really is an image natively string checked
    if (fileType && fileType.includes("image")) {
        displayElement = document.createElement('img');
        displayElement.className = 'preview-img';
        displayElement.src = dataUrl;
    } else {
        // Build a generic file block
        displayElement = document.createElement('div');
        displayElement.className = 'generic-file-block';
        displayElement.innerHTML = `
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 8px; color: var(--forest-moss); opacity: 0.8;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            <span style="font-size: 0.75rem; text-align: center; word-break: break-all; width: 90%; line-height: 1.2; color: var(--forest-deep);">${fileName}</span>
        `;
        displayElement.style.display = 'flex';
        displayElement.style.flexDirection = 'column';
        displayElement.style.justifyContent = 'center';
        displayElement.style.alignItems = 'center';
        displayElement.style.position = 'absolute';
        displayElement.style.top = '0';
        displayElement.style.left = '0';
        displayElement.style.width = '100%';
        displayElement.style.height = '100%';
        displayElement.style.padding = '10px';
        displayElement.style.boxSizing = 'border-box';
    }

    // Create Download button
    const dlBtn = document.createElement('button');
    dlBtn.className = 'download-btn';
    dlBtn.title = 'Download File';
    dlBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`;

    // Set up download logic
    dlBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent other click events
        const a = document.createElement('a');
        a.href = dataUrl;

        // Use realistic extension if available based on fileType
        let ext = fileType.includes("image") ? fileType.split('/')[1] || "png" : fileType.split('/')[1] || "bin";
        a.download = fileName !== "Shared File" ? fileName : `tgnas-shared-${Date.now()}.${ext}`;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });

    // Create Copy button (Only for images to be safe with Clipboard Web API)
    if (fileType && fileType.includes("image")) {
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-img-btn';
        copyBtn.title = 'Copy Image';
        copyBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

        // Set up copy logic
        copyBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            try {
                // Convert base64 Data URL to Blob for Clipboard API
                const response = await fetch(dataUrl);
                const blob = await response.blob();

                await navigator.clipboard.write([
                    new ClipboardItem({
                        [blob.type]: blob
                    })
                ]);

                // Temporary checkmark icon
                const originalIcon = copyBtn.innerHTML;
                copyBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                setTimeout(() => copyBtn.innerHTML = originalIcon, 2000);
            } catch (err) {
                console.error('Failed to copy image: ', err);
                alert("Unable to copy image to clipboard.");
            }
        });
        container.appendChild(copyBtn);
    }

    // Create Delete (X) button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-item-btn';
    deleteBtn.title = 'Delete Item';
    deleteBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

    // Set up delete logic
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        container.remove();
        // Hide Download All if < 2 images left
        if (targetGridId === 'receiver-image-grid' && downloadAllBtn && grid.children.length < 2) {
            downloadAllBtn.classList.add("hidden");
        }
        // Tell peer to delete it
        socket.emit('delete_item', { roomId: currentRoom, id: uniqueId });
    });

    container.appendChild(displayElement);
    container.appendChild(deleteBtn); // Add the X button to the top right
    container.appendChild(dlBtn);
    grid.appendChild(container);

    // If this is the receiver grid, handle the download all button logic
    if (targetGridId === 'receiver-image-grid' && downloadAllBtn && grid.children.length > 1) {
        downloadAllBtn.classList.remove("hidden");
    }
}

// Listen for updates from other people in the room
socket.on('text_received', (text) => {
    // We only want to update the text part, not destroy the image grid
    let textNode = Array.from(previewBox.childNodes).find(n => n.nodeType === Node.TEXT_NODE);
    if (textNode) {
        textNode.nodeValue = text;
    } else {
        previewBox.insertBefore(document.createTextNode(text), previewBox.firstChild);
    }
});

socket.on('image_received', (data) => {
    // When we receive an image, it goes to our receiver (right) box
    let base64Image = data.imageBuffer || data;
    let uniqueId = data.id || null;
    let fileType = data.fileType || "image/png";
    let fileName = data.fileName || "Shared File";
    renderFileInGrid(base64Image, 'receiver-image-grid', uniqueId, fileType, fileName);
});

socket.on('peer_typing', () => {
    let indicator = document.getElementById("typing-indicator");
    if (indicator) indicator.classList.remove("hidden");
});

socket.on('peer_stopped_typing', () => {
    let indicator = document.getElementById("typing-indicator");
    if (indicator) indicator.classList.add("hidden");
});

socket.on('clear_room', () => {
    let senderGrid = document.getElementById('sender-image-grid');
    let receiverGrid = document.getElementById('receiver-image-grid');

    // Only clear the right side (peer data) OR both depending on logic.
    // If peer clicks clear, it clears everything. 
    textarea.value = "";
    if (senderGrid) senderGrid.innerHTML = "";
    if (receiverGrid) receiverGrid.innerHTML = "";

    // Clear right side text
    let textNode = Array.from(previewBox.childNodes).find(n => n.nodeType === Node.TEXT_NODE);
    if (textNode) {
        textNode.nodeValue = "";
    }
});

socket.on('delete_item', (data) => {
    const itemToRemove = document.getElementById(data.id);
    if (itemToRemove) {
        itemToRemove.remove();

        let receiverGrid = document.getElementById('receiver-image-grid');
        if (receiverGrid && downloadAllBtn && receiverGrid.children.length < 2) {
            downloadAllBtn.classList.add("hidden");
        }
    }
});

// Listen for room status (how many people are in the room)
socket.on('room_status', (data) => {
    if (data.count >= 2) {
        textarea.disabled = false;
        textarea.placeholder = isSender ? "Your text or Image to share... Paste anything here" : "Type here to reply... ";
    } else {
        textarea.disabled = true;
        textarea.placeholder = "Waiting for someone to join...";
    }
});