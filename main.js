let time = document.getElementById("time")
let board = document.getElementById("board")
let modalWin = document.getElementById("modalWin")
let statusEl = document.getElementById("status")
let timeElapsed = document.getElementById("timeElapsed")
let score = document.getElementById("score")

let rowCount = 7
let colCount = 7
let grid = []
let turn = "player"
let isGameOver = false
let timerCount = 0

const timerInterval = setInterval(() => {
    timerCount++
    let m = Math.floor(timerCount / 60)
    let s = Math.floor(timerCount % 60)
    time.innerText = `${m < 10 ? "0" + m : m}:${s < 10 ? "0" + s : s}`
    timeElapsed.innerText = `${m < 10 ? "0" + m : m}:${s < 10 ? "0" + s : s}`

    if (isGameOver) clearInterval(timerInterval)
}, 1000);

for (let i = 0; i < rowCount; i++) {
    let rowEl = document.createElement("div")
    rowEl.className = "row"
    let col = []

    for (let j = 0; j < colCount; j++) {
        let blockEl = document.createElement("div")
        blockEl.className = "block"

        if (i != 0) {
            blockEl.classList.add("place")
        }

        let data = {
            row: i,
            col: j,
            element: blockEl,
            isStop:false
        }

        blockEl.addEventListener("mousemove", (e) => {
            document.querySelectorAll(".arrow").forEach(el => el.classList.remove("arrow"))
            grid[0][j].element.classList.add("arrow")
        })

        blockEl.addEventListener("click", (e) => {
            if (blockEl.classList.contains("player") || blockEl.classList.contains("bot")) return
            if (turn == "bot" || isGameOver) return
            handleDrop(j, turn)
            setTimeout(() => {
                turn = turn == "player" ? "bot" : "player"
            }, 500);
        })

        col.push(data)
        rowEl.append(blockEl)
    }

    grid.push(col)
    board.append(rowEl)
}

function checkAll() {
    let placedLength = document.querySelectorAll(".placed").length
    if (placedLength == (rowCount - 1) * colCount) {
        isGameOver = true
        modalWin.classList.remove("hide")
        statusEl.textContent = "draw"
    }

    for (let i = 0; i < rowCount; i++) {
        for (let j = 0; j < colCount; j++) {
            if (grid[i][j].element.classList.contains(turn) && grid[i][j].isStop == true) {
                checkWin(i, j, turn)
            }
        }
    }
}

let directions = [
    { row: 0, col: 1 },
    { row: 0, col: -1 },
    { row: 1, col: 0 },
    { row: -1, col: 0 },
    { row: 1, col: 1 },
    { row: 1, col: -1 },
    { row: -1, col: 1 },
    { row: -1, col: -1 },
]

const opponent = (player) => player == "player" ? "bot" : "player"

function checkWin(row, col, player) {
    document.querySelectorAll(".check").forEach(el => el.classList.remove("check"))
    for (let dir of directions) {
        let newRow = dir.row + row
        let newCol = dir.col + col
        let streaks = []
        streaks.push(grid[row][col].element)
        while (newRow >= 1 && newRow < rowCount && newCol >= 0 && newCol < colCount) {
            let block = grid[newRow][newCol].element

            if (block.classList.contains(player)) {
                block.classList.add(player)
                streaks.push(block)
                console.log({player, streaks})

                if (streaks.length == 4) {
                    console.log("menang")
                    isGameOver = true
                    modalWin.classList.remove("hide")
                    statusEl.textContent = `${streaks[0].classList.contains("player") ? "player" : "bot"} win`
                    streaks.forEach(el => el.classList.add("winning"))
                    break
                }
            } else {
                break
            }

            newRow += dir.row
            newCol += dir.col
        }
    }
}

function handleDrop(col, player) {
    let row = 1
    const dropInterval = setInterval(() => {
        if (row < rowCount) {
            if (row > 0) {
                grid[row - 1][col].element.classList.remove(player)
                grid[row - 1][col].element.classList.remove("placed")
                grid[row - 1][col].isStop = false
            }

            if (row + 1 < rowCount) {
                if (
                    grid[row + 1][col].element.classList.contains("player") ||
                    grid[row + 1][col].element.classList.contains("bot")
                ) {
                    clearInterval(dropInterval)
                }
            }

            grid[row][col].element.classList.add(player)
            grid[row][col].element.classList.add("placed")
            grid[row][col].isStop = true
            row++
        } else clearInterval(dropInterval)
    }, 150);
}

function randomize(min, max) {
    return Math.floor(Math.random() * (max - min) + min)
}

const botMove = setInterval(() => {
    if (turn != "bot" || isGameOver) return
    setTimeout(() => {
        let randomCol = randomize(0, colCount)
        if (grid[1][randomCol].element.classList.contains("placed")) return

        if (!grid[1][randomCol].element.classList.contains("placed")) {
            handleDrop(randomCol, "bot")
            turn = "player"
        }
    }, 500);
}, 1000);

const checkingInterval = setInterval(() => {
    if (isGameOver) return
    checkAll()
}, 150);