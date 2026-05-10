const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const nextCanvas = document.getElementById('next');
const nextContext = nextCanvas.getContext('2d');

context.scale(20, 20);
nextContext.scale(20, 20);

// Colors for each piece
const colors = [
    null,
    '#00f2ff', // I - Cyan
    '#fff01f', // O - Yellow
    '#bc13fe', // T - Purple
    '#39ff14', // S - Green
    '#ff3131', // Z - Red
    '#0044ff', // J - Blue
    '#ff8800', // L - Orange
];

function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = arena.length - 1; y > 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }

        const row = arena.splice(y, 1)[0].fill(0);
        arena.unshift(row);
        ++y;

        player.score += rowCount * 10;
        rowCount *= 2;
        player.lines += 1;
        
        if (player.lines % 10 === 0) {
            player.level += 1;
            dropInterval = Math.max(100, 1000 - (player.level - 1) * 100);
        }
    }
    updateScore();
}

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
               (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece(type) {
    if (type === 'I') {
        return [
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
        ];
    } else if (type === 'L') {
        return [
            [0, 7, 0],
            [0, 7, 0],
            [0, 7, 7],
        ];
    } else if (type === 'J') {
        return [
            [0, 6, 0],
            [0, 6, 0],
            [6, 6, 0],
        ];
    } else if (type === 'O') {
        return [
            [2, 2],
            [2, 2],
        ];
    } else if (type === 'Z') {
        return [
            [5, 5, 0],
            [0, 5, 5],
            [0, 0, 0],
        ];
    } else if (type === 'S') {
        return [
            [0, 4, 4],
            [4, 4, 0],
            [0, 0, 0],
        ];
    } else if (type === 'T') {
        return [
            [0, 3, 0],
            [3, 3, 3],
            [0, 0, 0],
        ];
    }
}

function draw() {
    // Clear canvas
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Draw arena with subtle grid
    drawMatrix(arena, {x: 0, y: 0});
    drawMatrix(player.matrix, player.pos);
}

function drawMatrix(matrix, offset, ctx = context) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const color = colors[value];
                
                // Block shadow/glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = color;
                
                // Fill block
                ctx.fillStyle = color;
                ctx.fillRect(x + offset.x, y + offset.y, 1, 1);
                
                // Add highlight/border
                ctx.shadowBlur = 0;
                ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                ctx.lineWidth = 0.05;
                ctx.strokeRect(x + offset.x, y + offset.y, 1, 1);
                
                // Subtle inner detail
                ctx.fillStyle = 'rgba(255,255,255,0.2)';
                ctx.fillRect(x + offset.x + 0.1, y + offset.y + 0.1, 0.2, 0.2);
            }
        });
    });
}

function drawNext() {
    nextContext.fillStyle = '#000';
    nextContext.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    const nextMatrix = createPiece(player.next);
    // Center the next piece
    const offset = {
        x: (nextCanvas.width / 20 - nextMatrix[0].length) / 2,
        y: (nextCanvas.height / 20 - nextMatrix.length) / 2
    };
    drawMatrix(nextMatrix, offset, nextContext);
}

function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [
                matrix[x][y],
                matrix[y][x],
            ] = [
                matrix[y][x],
                matrix[x][y],
            ];
        }
    }
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function playerDrop() {
    player.pos.y++;
    if (collide(arena, player)) {
        player.pos.y--;
        merge(arena, player);
        playerReset();
        arenaSweep();
        updateScore();
    }
    dropCounter = 0;
}

function playerMove(offset) {
    player.pos.x += offset;
    if (collide(arena, player)) {
        player.pos.x -= offset;
    }
}

function playerReset() {
    const pieces = 'ILJOTSZ';
    player.matrix = createPiece(player.next || pieces[pieces.length * Math.random() | 0]);
    player.next = pieces[pieces.length * Math.random() | 0];
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) -
                   (player.matrix[0].length / 2 | 0);
    
    if (collide(arena, player)) {
        gameOver();
    }
    drawNext();
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
}

function playerHardDrop() {
    while (!collide(arena, player)) {
        player.pos.y++;
    }
    player.pos.y--;
    merge(arena, player);
    playerReset();
    arenaSweep();
    updateScore();
    dropCounter = 0;
}

let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let isPaused = true;

function update(time = 0) {
    if (isPaused) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }

    draw();
    requestAnimationFrame(update);
}

function updateScore() {
    document.getElementById('score').innerText = player.score.toString().padStart(6, '0');
    document.getElementById('level').innerText = player.level;
    document.getElementById('lines').innerText = player.lines;
}

function gameOver() {
    isPaused = true;
    document.getElementById('overlay-title').innerText = 'KẾT THÚC';
    document.getElementById('start-btn').innerText = 'CHƠI LẠI';
    document.getElementById('overlay').classList.remove('hidden');
}

function startGame() {
    arena.forEach(row => row.fill(0));
    player.score = 0;
    player.level = 1;
    player.lines = 0;
    dropInterval = 1000;
    playerReset();
    updateScore();
    isPaused = false;
    document.getElementById('overlay').classList.add('hidden');
    requestAnimationFrame(update);
}

const arena = createMatrix(12, 20);

const player = {
    pos: {x: 0, y: 0},
    matrix: null,
    next: null,
    score: 0,
    level: 1,
    lines: 0,
};

document.addEventListener('keydown', event => {
    if (isPaused) return;
    
    if (event.keyCode === 37) {
        playerMove(-1);
    } else if (event.keyCode === 39) {
        playerMove(1);
    } else if (event.keyCode === 40) {
        playerDrop();
    } else if (event.keyCode === 38) {
        playerRotate(1);
    } else if (event.keyCode === 32) {
        playerHardDrop();
    }
});

// Mobile Controls
document.getElementById('left').addEventListener('touchstart', (e) => { e.preventDefault(); playerMove(-1); });
document.getElementById('right').addEventListener('touchstart', (e) => { e.preventDefault(); playerMove(1); });
document.getElementById('rotate').addEventListener('touchstart', (e) => { e.preventDefault(); playerRotate(1); });
document.getElementById('down').addEventListener('touchstart', (e) => { e.preventDefault(); playerDrop(); });
document.getElementById('drop').addEventListener('touchstart', (e) => { e.preventDefault(); playerHardDrop(); });

// Mouse support for mobile buttons too
document.getElementById('left').addEventListener('click', () => playerMove(-1));
document.getElementById('right').addEventListener('click', () => playerMove(1));
document.getElementById('rotate').addEventListener('click', () => playerRotate(1));
document.getElementById('down').addEventListener('click', () => playerDrop());
document.getElementById('drop').addEventListener('click', () => playerHardDrop());

document.getElementById('start-btn').addEventListener('click', () => {
    startGame();
});

// Initialize
updateScore();
draw();
