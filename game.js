
// ---------------- SELECT ELEMENTS ----------------

const boxes = document.querySelectorAll(".box");

const resetBtn = document.querySelector("#resetBtn");
const newGame = document.querySelector("#newGame");

const msg = document.querySelector("#msg");
const msgBox = document.querySelector(".msgBox");

const onePlayer = document.querySelector("#onePlayer");
const twoPlayers = document.querySelector("#twoPlayers");

const gameStatus = document.querySelector("#gameStatus");

// Score elements
const scoreXElement = document.querySelector("#scoreX");
const scoreOElement = document.querySelector("#scoreO");
const drawScoreElement = document.querySelector("#drawScore");


// ---------------- GAME VARIABLES ----------------

let currentPlayer = "X";

let gameMode = "twoPlayer";

let count = 0;
let gameOver = false;

let scoreX = 0;
let scoreO = 0;
let drawScore = 0;

let aiTimer = null;


// Winning combinations
const winPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];


// ---------------- GAME STATUS ----------------

function updateStatus() {

    if (gameOver) return;

    if (gameMode === "onePlayer") {

        if (currentPlayer === "X") {
            gameStatus.innerText = "Your Turn (X)";
        } else {
            gameStatus.innerText = "AI Thinking...";
        }

    } else {

        gameStatus.innerText =
            `Player ${currentPlayer}'s Turn`;

    }
}


// ---------------- PLAYER MOVE ----------------

boxes.forEach((box, index) => {

    box.addEventListener("click", () => {

        if (gameOver || box.disabled) return;

        // Prevent clicking during AI's turn
        if (gameMode === "onePlayer" &&
            currentPlayer !== "X") {
            return;
        }

        playMove(index, currentPlayer);

    });

});


// ---------------- PLAY MOVE ----------------

function playMove(index, player) {

    const box = boxes[index];

    if (gameOver || box.innerText !== "") return;

    box.innerText = player;

    box.classList.add(player);

    box.disabled = true;

    count++;

    // Check winner
    const winner = checkWinner();

    if (winner) {
        showWinner(winner);
        return;
    }

    // Check draw
    if (count === 9) {
        gameDraw();
        return;
    }

    // Switch player
    currentPlayer = player === "X" ? "O" : "X";

    updateStatus();

    // Computer turn
    if (gameMode === "onePlayer" &&
        currentPlayer === "O") {

        gameStatus.innerText = "AI Thinking...";

        aiTimer = setTimeout(computerMove, 600);

    }

}


// ---------------- MEDIUM AI ----------------

function computerMove() {

    if (gameOver || gameMode !== "onePlayer") return;

    const aiMove = findBestMove();

    if (aiMove !== -1) {
        playMove(aiMove, "O");
    }

}


// Find winning or blocking moves

function findWinningMove(player) {

    for (let pattern of winPatterns) {

        const [a, b, c] = pattern;

        const values = [
            boxes[a].innerText,
            boxes[b].innerText,
            boxes[c].innerText
        ];

        const emptyCount =
            values.filter(value => value === "").length;

        const playerCount =
            values.filter(value => value === player).length;

        if (emptyCount === 1 && playerCount === 2) {

            if (values[0] === "") return a;
            if (values[1] === "") return b;
            if (values[2] === "") return c;

        }

    }

    return -1;

}


// AI strategy


function findBestMove() {

    // 1. AI always takes a winning opportunity
    let move = findWinningMove("O");

    if (move !== -1) {
        return move;
    }

    // 2. Block the player most of the time (65%)
    move = findWinningMove("X");

    if (move !== -1 && Math.random() < 0.65) {
        return move;
    }

    // 3. Prefer center, but not every time (70%)
    if (
        boxes[4].innerText === "" &&
        Math.random() < 0.70
    ) {
        return 4;
    }

    // 4. Prefer corners (60%)
    const corners = [0, 2, 6, 8];

    const availableCorners = corners.filter(
        index => boxes[index].innerText === ""
    );

    if (
        availableCorners.length > 0 &&
        Math.random() < 0.60
    ) {

        return availableCorners[
            Math.floor(Math.random() * availableCorners.length)
        ];

    }

    // 5. Otherwise choose any available box
    const availableBoxes = [];

    boxes.forEach((box, index) => {

        if (box.innerText === "") {
            availableBoxes.push(index);
        }

    });

    if (availableBoxes.length > 0) {

        return availableBoxes[
            Math.floor(Math.random() * availableBoxes.length)
        ];

    }

    return -1;
}



// ---------------- CHECK WINNER ----------------

function checkWinner() {

    for (let pattern of winPatterns) {

        const [a, b, c] = pattern;

        const pos1 = boxes[a].innerText;
        const pos2 = boxes[b].innerText;
        const pos3 = boxes[c].innerText;

        if (
            pos1 !== "" &&
            pos1 === pos2 &&
            pos2 === pos3
        ) {

            // Highlight winning boxes
            boxes[a].classList.add("winner");
            boxes[b].classList.add("winner");
            boxes[c].classList.add("winner");

            return pos1;

        }

    }

    return null;

}


// ---------------- SHOW WINNER ----------------

function showWinner(winner) {

    gameOver = true;

    clearTimeout(aiTimer);

    if (winner === "X") {

        scoreX++;

        scoreXElement.innerText = scoreX;

    } else {

        scoreO++;

        scoreOElement.innerText = scoreO;

    }

    if (gameMode === "onePlayer") {

        msg.innerText =
            winner === "X"
            ? "Congratulations! You Won!"
            : "AI Wins! Better Luck Next Time!";

    } else {

        msg.innerText = `Congratulations! Player ${winner} Wins!`;

    }

    gameStatus.innerText = `Player ${winner} Won!`;

    msgBox.classList.remove("hide");

    disableBoxes();

}


// ---------------- GAME DRAW ----------------

function gameDraw() {

    gameOver = true;

    drawScore++;

    drawScoreElement.innerText = drawScore;

    msg.innerText = "Game Was Draw!";

    gameStatus.innerText = "It's a Draw!";

    msgBox.classList.remove("hide");

    disableBoxes();

}


// ---------------- DISABLE BOXES ----------------

function disableBoxes() {

    boxes.forEach(box => {
        box.disabled = true;
    });

}


// ---------------- RESET GAME ----------------

function resetGame() {

    clearTimeout(aiTimer);

    currentPlayer = "X";

    count = 0;

    gameOver = false;

    msgBox.classList.add("hide");

    boxes.forEach(box => {

        box.innerText = "";

        box.disabled = false;

        box.classList.remove(
            "X",
            "O",
            "winner"
        );

    });

    updateStatus();

}


// ---------------- GAME MODES ----------------

onePlayer.addEventListener("click", () => {

    gameMode = "onePlayer";

    onePlayer.classList.add("active");
    twoPlayers.classList.remove("active");

    resetGame();

});

twoPlayers.addEventListener("click", () => {

    gameMode = "twoPlayer";

    twoPlayers.classList.add("active");
    onePlayer.classList.remove("active");

    resetGame();

});


// ---------------- BUTTONS ----------------

// New Game: Start another round
newGame.addEventListener("click", resetGame);

// Reset Game: Clear current board
resetBtn.addEventListener("click", resetGame);


// ---------------- INITIAL STATUS ----------------

updateStatus();
