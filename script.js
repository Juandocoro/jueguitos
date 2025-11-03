// --- Conexión con el Servidor ---
// La variable io() viene del script que añadimos en index.html
const socket = io("http://localhost:8000", { autoConnect: false });

socket.on('connect', () => {
    console.log("Conectado al servidor de IA con id:", socket.id);
});

socket.on('disconnect', () => {
    console.log("Desconectado del servidor de IA.");
});

// --- Elementos del DOM ---
const canvas = document.getElementById('pongCanvas');
const context = canvas.getContext('2d');
const mainMenu = document.getElementById('main-menu');
const difficultyMenu = document.getElementById('difficulty-menu');
const gameContainer = document.getElementById('game-container');
const inGameUI = document.getElementById('in-game-ui');
const p1Controls = document.getElementById('p1-controls');
const p2Controls = document.getElementById('p2-controls');

// Botones
const onePlayerButton = document.getElementById('one-player');
const twoPlayersButton = document.getElementById('two-players');
const backToMainButton = document.getElementById('back-to-main');
const inGameMenuButton = document.getElementById('back-to-menu-ingame');

// --- Estado del Juego ---
let gameMode = null;
let gameInterval = null;
canvas.width = 800; canvas.height = 600;

// --- Objetos del Juego ---
const ball = { x: canvas.width / 2, y: canvas.height / 2, radius: 10, velocityX: 5, velocityY: 5, speed: 7, color: 'WHITE' };
const user = { x: 0, y: (canvas.height - 100) / 2, width: 10, height: 100, score: 0, color: 'WHITE' };
const com = { x: canvas.width - 10, y: (canvas.height - 100) / 2, width: 10, height: 100, score: 0, color: 'WHITE' };
const net = { x: (canvas.width - 2) / 2, y: 0, height: 10, width: 2, color: 'WHITE' };

// --- Lógica de Controles ---
const keys = { w: false, s: false, ArrowUp: false, ArrowDown: false };
function handleKeyDown(event) { if (event.key in keys) { keys[event.key] = true; document.getElementById(`key-${event.key}`)?.classList.add('active'); } }
function handleKeyUp(event) { if (event.key in keys) { keys[event.key] = false; document.getElementById(`key-${event.key}`)?.classList.remove('active'); } }
function movePaddleWithMouse(evt) {
    let rect = canvas.getBoundingClientRect();
    user.y = evt.clientY - rect.top - user.height / 2;
    const mouseIcon = document.getElementById('mouse-icon');
    if(mouseIcon) { mouseIcon.classList.add('active'); setTimeout(() => mouseIcon.classList.remove('active'), 100); }
}

// --- Funciones de Dibujo ---
function drawRect(x, y, w, h, color) { context.fillStyle = color; context.fillRect(x, y, w, h); }
function drawArc(x, y, r, color) { context.fillStyle = color; context.beginPath(); context.arc(x, y, r, 0, Math.PI * 2, true); context.closePath(); context.fill(); }
function drawText(text, x, y, color) { context.fillStyle = color; context.font = "75px fantasy"; context.fillText(text, x, y); }
function drawNet() { for (let i = 0; i <= canvas.height; i += 15) drawRect(net.x, net.y + i, net.width, net.height, net.color); }

// --- Lógica del Juego ---
function resetBall() { ball.x = canvas.width / 2; ball.y = canvas.height / 2; ball.velocityX = -ball.velocityX; ball.speed = 7; }
function collision(b, p) { return p.x < b.x + b.radius && p.y < b.y + b.radius && b.x - b.radius < p.x + p.width && b.y - b.radius < p.y + p.height; }

function update() {
    // Para el modo 1P, enviar estado al servidor y dejar que la IA se mueva por el evento 'ai_move'
    if (gameMode === '1P') {
        if (keys.ArrowUp && user.y > 0) user.y -= 8;
        if (keys.ArrowDown && user.y < canvas.height - user.height) user.y += 8;
        // Enviar estado al servidor
        socket.emit('game_state', { ball, com });
    } else if (gameMode === '2P') {
        if (keys.w && user.y > 0) user.y -= 8;
        if (keys.s && user.y < canvas.height - user.height) user.y += 8;
        if (keys.ArrowUp && com.y > 0) com.y -= 8;
        if (keys.ArrowDown && com.y < canvas.height - com.height) com.y += 8;
    }

    ball.x += ball.velocityX; ball.y += ball.velocityY;
    if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) ball.velocityY = -ball.velocityY;

    let player = (ball.x < canvas.width / 2) ? user : com;
    if (collision(ball, player)) {
        let collidePoint = (ball.y - (player.y + player.height / 2)) / (player.height / 2);
        let angleRad = (Math.PI / 4) * collidePoint;
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;
        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);
        ball.speed += 0.5;
    }

    if (ball.x - ball.radius < 0) { com.score++; resetBall(); } 
    else if (ball.x + ball.radius > canvas.width) { user.score++; resetBall(); }
}

function render() { drawRect(0, 0, canvas.width, canvas.height, "BLACK"); drawNet(); drawText(user.score, canvas.width/4, canvas.height/5, "WHITE"); drawText(com.score, 3*canvas.width/4, canvas.height/5, "WHITE"); drawRect(user.x, user.y, user.width, user.height, user.color); drawRect(com.x, com.y, com.width, com.height, com.color); drawArc(ball.x, ball.y, ball.radius, ball.color); }
function gameLoop() { update(); render(); }

// --- Lógica de Navegación y Menús ---
function setupControlGuides() { /* ... (código de la respuesta anterior) ... */ }
function goToMainMenu() { /* ... (código de la respuesta anterior) ... */ }
function startGame() { /* ... (código de la respuesta anterior) ... */ }

// --- INICIO Y NAVEGACIÓN ---
function setupControlGuides(){
    p1Controls.innerHTML = ''; p2Controls.innerHTML = '';
    if(gameMode === '1P'){
        p1Controls.innerHTML = `<span>J1</span><div id="mouse-icon" class="mouse-icon"></div><span>o</span><div id="key-ArrowUp" class="key">↑</div><div id="key-ArrowDown" class="key">↓</div>`;
        p2Controls.innerHTML = `<span>IA</span>`;
    } else if (gameMode === '2P'){
        p1Controls.innerHTML = `<span>J1</span><div id="key-w" class="key">W</div><div id="key-s" class="key">S</div>`;
        p2Controls.innerHTML = `<span>J2</span><div id="key-ArrowUp" class="key">↑</div><div id="key-ArrowDown" class="key">↓</div>`;
    }
}

function goToMainMenu() {
    if(socket.connected) socket.disconnect();
    clearInterval(gameInterval);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    canvas.removeEventListener("mousemove", movePaddleWithMouse);
    gameContainer.style.display = 'none';
    inGameUI.style.display = 'none';
    difficultyMenu.style.display = 'none';
    mainMenu.style.display = 'block';
    p1Controls.innerHTML = ''; p2Controls.innerHTML = '';
}

function startGame() {
    if (gameMode === '1P') socket.connect();
    mainMenu.style.display = 'none';
    difficultyMenu.style.display = 'none';
    gameContainer.style.display = 'flex';
    inGameUI.style.display = 'block';
    user.score = 0; com.score = 0;
    resetBall();
    setupControlGuides();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.removeEventListener("mousemove", movePaddleWithMouse);
    if (gameMode === '1P') canvas.addEventListener("mousemove", movePaddleWithMouse);
    gameInterval = setInterval(gameLoop, 1000 / 50);
}

// --- Event Listeners ---
socket.on('ai_move', (data) => {
    const { action } = data;
    if (action === 1 && com.y > 0) { // Mover arriba
        com.y -= 8;
    } else if (action === 2 && com.y < canvas.height - com.height) { // Mover abajo
        com.y += 8;
    }
    // action === 0 es quedarse quieto
});

onePlayerButton.addEventListener('click', () => {
    // El menú de dificultad ya no se usa, la IA es externa
    gameMode = '1P';
    startGame();
});

twoPlayersButton.addEventListener('click', () => {
    gameMode = '2P';
    startGame();
});

backToMainButton.addEventListener('click', goToMainMenu);

inGameMenuButton.addEventListener('click', () => {
    const confirmation = confirm("¿Estás seguro de volver al menú? Perderás todo el progreso de la partida.");
    if (confirmation) goToMainMenu();
});

// Se eliminan los listeners de los botones de dificultad ya que no se usan.