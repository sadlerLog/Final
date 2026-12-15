const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best");
const messageElement = document.getElementById("message");
const messageTitleElement = document.getElementById("message-title");

let board = [];
let score = 0;
let best = Number(localStorage.getItem("2048-best")) || 0;
let hasWon = false;

function startGame() {
    board = Array.from({ length: 4 }, () => Array(4).fill(0));
    score = 0;
    hasWon = false;
    messageElement.hidden = true;
    addRandomTile();
    addRandomTile();
    updateGame();
}

function addRandomTile() {
    const emptyCells = [];

    board.forEach((row, rowIndex) => {
        row.forEach((value, columnIndex) => {
            if (value === 0) {
                emptyCells.push({ rowIndex, columnIndex });
            }
        });
    });

    if (emptyCells.length === 0) {
        return;
    }

    const chosen = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[chosen.rowIndex][chosen.columnIndex] = Math.random() < 0.9 ? 2 : 4;
}

function slideAndMerge(line) {
    const values = line.filter((value) => value !== 0);
    const merged = [];

    for (let index = 0; index < values.length; index += 1) {
        if (values[index] === values[index + 1]) {
            const combined = values[index] * 2;
            merged.push(combined);
            score += combined;
            if (combined === 2048) {
                hasWon = true;
            }
            index += 1;
        } else {
            merged.push(values[index]);
        }
    }

    while (merged.length < 4) {
        merged.push(0);
    }

    return merged;
}

function move(direction) {
    const previousBoard = board.map((row) => [...row]);

    if (direction === "left" || direction === "right") {
        board = board.map((row) => {
            const adjustedRow = direction === "right" ? [...row].reverse() : [...row];
            const mergedRow = slideAndMerge(adjustedRow);
            return direction === "right" ? mergedRow.reverse() : mergedRow;
        });
    } else {
        for (let column = 0; column < 4; column += 1) {
            const columnValues = board.map((row) => row[column]);
            const adjustedColumn = direction === "down" ? [...columnValues].reverse() : [...columnValues];
            const mergedColumn = slideAndMerge(adjustedColumn);
            const finalColumn = direction === "down" ? mergedColumn.reverse() : mergedColumn;

            finalColumn.forEach((value, rowIndex) => {
                board[rowIndex][column] = value;
            });
        }
    }

    const changed = previousBoard.some((row, rowIndex) =>
        row.some((value, columnIndex) => value !== board[rowIndex][columnIndex])
    );

    if (changed) {
        addRandomTile();
    }

    updateGame();

    if (changed && hasWon) {
        showMessage("You reached 2048!");
    } else if (!canMove()) {
        showMessage("Game Over");
    }
}

function canMove() {
    for (let row = 0; row < 4; row += 1) {
        for (let column = 0; column < 4; column += 1) {
            const value = board[row][column];
            if (value === 0) {
                return true;
            }
            if (column < 3 && value === board[row][column + 1]) {
                return true;
            }
            if (row < 3 && value === board[row + 1][column]) {
                return true;
            }
        }
    }
    return false;
}

function showMessage(title) {
    messageTitleElement.textContent = title;
    messageElement.hidden = false;
}

function updateGame() {
    boardElement.innerHTML = "";

    board.forEach((row) => {
        row.forEach((value) => {
            const tile = document.createElement("div");
            tile.className = "tile";

            if (value !== 0) {
                tile.dataset.value = String(value);
                tile.textContent = String(value);
                tile.setAttribute("aria-label", String(value));
            }

            boardElement.appendChild(tile);
        });
    });

    if (score > best) {
        best = score;
        localStorage.setItem("2048-best", String(best));
    }

    scoreElement.textContent = String(score);
    bestElement.textContent = String(best);
}

const keyDirections = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right"
};

document.addEventListener("keydown", (event) => {
    const direction = keyDirections[event.key];
    if (direction) {
        event.preventDefault();
        move(direction);
    }
});

document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => move(button.dataset.direction));
});

document.getElementById("new-game").addEventListener("click", startGame);
document.getElementById("play-again").addEventListener("click", startGame);

let touchStartX = 0;
let touchStartY = 0;

boardElement.addEventListener("touchstart", (event) => {
    const touch = event.changedTouches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
}, { passive: true });

boardElement.addEventListener("touchend", (event) => {
    const touch = event.changedTouches[0];
    const differenceX = touch.clientX - touchStartX;
    const differenceY = touch.clientY - touchStartY;

    if (Math.max(Math.abs(differenceX), Math.abs(differenceY)) < 30) {
        return;
    }

    if (Math.abs(differenceX) > Math.abs(differenceY)) {
        move(differenceX > 0 ? "right" : "left");
    } else {
        move(differenceY > 0 ? "down" : "up");
    }
}, { passive: true });

bestElement.textContent = String(best);
startGame();
