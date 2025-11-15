// VARIABILE GLOBALE
let canvas, ctx;
let gameState = 'menu'; // menu, playing, gameover
let player = {};
let zombies = [];
let bullets = [];
let currentWave = 1;
let score = 0;

// INITIALIZARE JOC
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Setup event listeners
    canvas.addEventListener('click', handleShoot);
    document.addEventListener('keydown', handleKeyPress);
    
    console.log('🎮 Zombie Survival initialized!');
}

// FUNCȚII MENIU
function startGame() {
    gameState = 'playing';
    document.getElementById('mainMenu').classList.remove('active');
    document.getElementById('gameScreen').classList.add('active');
    
    // Initializează jucătorul
    player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        width: 30,
        height: 50,
        health: 100,
        maxHealth: 100,
        speed: 5,
        color: '#4ecdc4'
    };
    
    // Resetează variabilele jocului
    zombies = [];
    bullets = [];
    currentWave = 1;
    score = 0;
    
    updateUI();
    gameLoop();
}

function showMainMenu() {
    gameState = 'menu';
    document.getElementById('gameOverScreen').classList.remove('active');
    document.getElementById('mainMenu').classList.add('active');
}

function showInstructions() {
    alert('🎯 CONTROALE:\nWASD - Mișcare\nMOUSE - Direcție tragere\nCLICK - Trage\n\n🎯 OBJECTIV:\nSupraviețuiește valurilor de zombi!');
}

// FUNCȚII JUCĂTOR
function handleKeyPress(e) {
    if (gameState !== 'playing') return;
    
    switch(e.key.toLowerCase()) {
        case 'w': player.y -= player.speed; break;
        case 's': player.y += player.speed; break;
        case 'a': player.x -= player.speed; break;
        case 'd': player.x += player.speed; break;
    }
    
    // Limitează jucătorul în canvas
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
}

function handleShoot(e) {
    if (gameState !== 'playing') return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Calculează direcția
    const angle = Math.atan2(mouseY - player.y, mouseX - player.x);
    
    bullets.push({
        x: player.x + player.width / 2,
        y: player.y + player.height / 2,
        speed: 10,
        angle: angle,
        damage: 25
    });
    
    updateAmmoUI();
}

// FUNCȚII ZOMBI
function spawnZombie() {
    // Spawnează zombi în afara ecranului
    const side = Math.floor(Math.random() * 4);
    let x, y;
    
    switch(side) {
        case 0: x = -50; y = Math.random() * canvas.height; break; // stânga
        case 1: x = canvas.width + 50; y = Math.random() * canvas.height; break; // dreapta
        case 2: x = Math.random() * canvas.width; y = -50; break; // sus
        case 3: x = Math.random() * canvas.width; y = canvas.height + 50; break; // jos
    }
    
    zombies.push({
        x: x,
        y: y,
        width: 40,
        height: 40,
        health: 100,
        speed: 1 + Math.random() * 1,
        color: '#2ecc71',
        type: 'basic'
    });
}

// FUNCȚII UI
function updateUI() {
    document.getElementById('healthText').textContent = player.health;
    document.getElementById('waveNumber').textContent = currentWave;
    document.getElementById('score').textContent = score;
    
    const healthPercent = (player.health / player.maxHealth) * 100;
    document.getElementById('healthFill').style.width = healthPercent + '%';
}

function updateAmmoUI() {
    // Pentru moment, ammo infinit
    document.getElementById('ammo').textContent = '∞';
}

// GAME LOOP
function gameLoop() {
    if (gameState !== 'playing') return;
    
    // CLEAR CANVAS
    ctx.fillStyle = '#0f3460';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // UPDATE LOGIC
    updateBullets();
    updateZombies();
    checkCollisions();
    
    // RENDER
    renderPlayer();
    renderZombies();
    renderBullets();
    
    // NEXT FRAME
    requestAnimationFrame(gameLoop);
}

// FUNCȚII RENDER
function renderPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Desenează "fața" jucătorului
    ctx.fillStyle = 'white';
    ctx.fillRect(player.x + player.width/2 - 5, player.y + 10, 10, 10);
}

function renderZombies() {
    zombies.forEach(zombie => {
        ctx.fillStyle = zombie.color;
        ctx.fillRect(zombie.x, zombie.y, zombie.width, zombie.height);
        
        // Health bar pentru zombi
        ctx.fillStyle = 'red';
        ctx.fillRect(zombie.x, zombie.y - 10, (zombie.health / 100) * zombie.width, 5);
    });
}

function renderBullets() {
    bullets.forEach(bullet => {
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
        ctx.fill();
    });
}

// FUNCȚII UPDATE
function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        
        // Mișcă glonțul
        bullet.x += Math.cos(bullet.angle) * bullet.speed;
        bullet.y += Math.sin(bullet.angle) * bullet.speed;
        
        // Șterge gloanțele care ies din ecran
        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            bullets.splice(i, 1);
        }
    }
}

function updateZombies() {
    // Spawnează zombi periodic
    if (Math.random() < 0.02) {
        spawnZombie();
    }
    
    zombies.forEach(zombie => {
        // AI simplu - urmărește jucătorul
        const dx = player.x - zombie.x;
        const dy = player.y - zombie.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            zombie.x += (dx / distance) * zombie.speed;
            zombie.y += (dy / distance) * zombie.speed;
        }
    });
}

function checkCollisions() {
    // Coliziuni gloanțe-zombi
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = zombies.length - 1; j >= 0; j--) {
            const bullet = bullets[i];
            const zombie = zombies[j];
            
            const dx = bullet.x - (zombie.x + zombie.width/2);
            const dy = bullet.y - (zombie.y + zombie.height/2);
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 25) { // Coliziune
                zombie.health -= bullet.damage;
                bullets.splice(i, 1);
                
                if (zombie.health <= 0) {
                    zombies.splice(j, 1);
                    score += 10;
                    updateUI();
                }
                break;
            }
        }
    }
}

// START JOC CÂND SE ÎNCARCĂ PAGINA
window.onload = init;