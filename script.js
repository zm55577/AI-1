let map = L.map('map').setView([53.430127, 14.564802], 18);
L.tileLayer.provider('Esri.WorldImagery').addTo(map);

document.getElementById("getLocation").addEventListener("click", () => {
    if (!navigator.geolocation) {
        alert("Twoja przeglądarka nie obsługuje geolokalizacji!");
        return;
    }

    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        map.setView([lat, lon], 18);
    });
});

if ("Notification" in window) {
    Notification.requestPermission().then(permission => {
        console.log("Zgoda na powiadomienia:", permission);
    });
}

document.getElementById("saveButton").addEventListener("click", () => {
    leafletImage(map, function (err, canvas) {
        if (err) {
            console.error(err);
            return;
        }

        let rasterCanvas = document.getElementById("rasterMap");
        let ctx = rasterCanvas.getContext("2d");
        ctx.drawImage(canvas, 0, 0, rasterCanvas.width, rasterCanvas.height);

        alert("Udało się pobrać mapę");

        generatePuzzlePieces(rasterCanvas);
    });
});

function generatePuzzlePieces(canvas) {
    const scatter = document.getElementById("scatterArea");
    const board = document.getElementById("puzzleBoard");

    scatter.innerHTML = "";
    board.innerHTML = "";

    const rows = 4;
    const cols = 4;
    const pieceWidth = canvas.width / cols;
    const pieceHeight = canvas.height / rows;
    const imageDataURL = canvas.toDataURL();

    const boardWidth = board.clientWidth;
    const boardHeight = board.clientHeight;

    const targetPieceWidth = boardWidth / cols;
    const targetPieceHeight = boardHeight / rows;

    let pieces = [];

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const piece = document.createElement("div");
            piece.classList.add("puzzle-piece");

            piece.style.backgroundImage = `url(${imageDataURL})`;
            piece.style.backgroundPosition = `-${x * pieceWidth}px -${y * pieceHeight}px`;
            piece.style.backgroundSize = `${canvas.width}px ${canvas.height}px`;

            piece.dataset.correctX = x;
            piece.dataset.correctY = y;

            pieces.push(piece);
        }
    }

    pieces.sort(() => Math.random() - 0.5);

    scatter.style.display = "grid";
    scatter.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    scatter.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    scatter.style.gap = "2px";

    pieces.forEach(piece => {
        piece.style.width = "100%";
        piece.style.height = "100%";
        scatter.appendChild(piece);
    });

    board.style.display = "grid";
    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    board.style.gap = "2px";

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const slot = document.createElement("div");
            slot.classList.add("puzzle-slot");
            slot.dataset.x = x;
            slot.dataset.y = y;
            board.appendChild(slot);
        }
    }

    enableDragAndDrop();
}

function enableDragAndDrop() {
    const pieces = document.querySelectorAll(".puzzle-piece");
    const slots = document.querySelectorAll(".puzzle-slot");
    const scatterArea = document.getElementById("scatterArea");

    const totalPieces = pieces.length;
    let gameCompleted = false;

    pieces.forEach((piece, index) => {
        piece.id = `piece-${index}`;
        piece.draggable = true;

        piece.addEventListener("dragstart", (event) => {
            event.dataTransfer.setData("text/plain", piece.id);
            piece.style.opacity = "0.6";
            piece.style.border = "2px dashed #4CAF50";
        });

        piece.addEventListener("dragend", () => {
            piece.style.opacity = "1";
            piece.style.border = "1px solid #666";
        });
    });

    function checkCompletion() {
        let correct = 0;
        const placedPieces = document.querySelectorAll(".puzzle-slot .puzzle-piece");

        placedPieces.forEach(piece => {
            const parent = piece.parentElement;
            const correctX = parseInt(piece.dataset.correctX);
            const correctY = parseInt(piece.dataset.correctY);
            const slotX = parseInt(parent.dataset.x);
            const slotY = parseInt(parent.dataset.y);

            if (correctX === slotX && correctY === slotY) {
                correct++;
                piece.classList.add("correct");
            } else {
                piece.classList.remove("correct");
            }
        });

        console.log(`Poprawnie ułożonych puzzli: ${correct}/${totalPieces}`);

        if (correct === totalPieces && !gameCompleted) {
            gameCompleted = true;
            console.log("🎉 Wszystkie puzzle poprawnie ułożone!");
            setTimeout(() => {
                alert("Brawo! Ułożyłeś cały obrazek!");
            }, 200);
        }
    }

    function enableDropZone(zone) {
        zone.addEventListener("dragover", (event) => {
            event.preventDefault();
            zone.style.border = "2px solid #4CAF50";
        });

        zone.addEventListener("dragleave", () => {
            if (zone.classList.contains("puzzle-slot")) {
                zone.style.border = "1px dashed #aaa";
            } else {
                zone.style.border = "1px dashed #ccc";
            }
        });

        zone.addEventListener("drop", (event) => {
            event.preventDefault();
            const pieceId = event.dataTransfer.getData("text/plain");
            const piece = document.getElementById(pieceId);

            if (zone.classList.contains("puzzle-slot") && zone.firstChild) return;

            if (piece.parentElement) {
                piece.parentElement.removeChild(piece);
            }
            zone.appendChild(piece);

            if (zone.classList.contains("puzzle-slot")) {
                zone.style.border = "1px dashed #aaa";
            } else {
                zone.style.border = "1px dashed #ccc";
            }

            checkCompletion();
        });
    }

    slots.forEach(enableDropZone);
    enableDropZone(scatterArea);

    console.log("Drag & Drop aktywny.");
}
