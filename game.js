```javascript
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Подгоняем размер экрана
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let gameRunning = false;

// Загрузка текстур (пока дефолтные пути, потом свяжем с внешней памятью)
const imgPlayer = new Image(); imgPlayer.src = 'player.png';
const imgWeapon = new Image(); imgWeapon.src = 'weapon.png';
const imgFloor = new Image(); imgFloor.src = 'floor.png';
const imgWall = new Image(); imgWall.src = 'wall.png';

// Объект игрока
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 64,
    speed: 5,
    angle: 0,
    weaponAngle: 0,
    isAttacking: false,
    attackTimer: 0
};

/ Виртуальный джойстик для мобилы
const joystick = {
    active: false,
    startX: 0, startY: 0,
    curX: 0, curY: 0,
    dirX: 0, dirY: 0,
    maxRadius: 60
};

// Простейшая карта (1 - стена, 0 - пол)
const map = [
    [1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1]
];
const tileSize = 64;

function startGame() {
    document.getElementById("menu").style.display = "none";
    gameRunning = true;
    gameLoop();
}

// Считываем касания экрана (Тачскрин)
window.addEventListener('touchstart', (e) => {
    let t = e.touches[0];
    // Если нажали в левой части экрана — это джойстик
    if (t.clientX < canvas.width / 2) {
        joystick.active = true;
        joystick.startX = t.clientX;
        joystick.startY = t.clientY;
        joystick.curX = t.clientX;
        joystick.curY = t.clientY;
    } else {
        // Нажали справа — атака!
        if (!player.isAttacking) {
            player.isAttacking = true;
            player.attackTimer = 0;
        }
    }
});

window.addEventListener('touchmove', (e) => {
    if (!joystick.active) return;
    let t = e.touches[0];
    joystick.curX = t.clientX;
    joystick.curY = t.clientY;

    let dx = joystick.curX - joystick.startX;
    let dy = joystick.curY - joystick.startY;
    let dist = Math.hypot(dx, dy);

    if (dist > joystick.maxRadius) {
        dx = (dx / dist) * joystick.maxRadius;
        dy = (dy / dist) * joystick.maxRadius;
    }

    joystick.dirX = dx / joystick.maxRadius;
    joystick.dirY = dy / joystick.maxRadius;
});

window.addEventListener('touchend', () => {
    joystick.active = false;
    joystick.dirX = 0;
    joystick.dirY = 0;
});

// Обновление физики
function update() {
    if (!gameRunning) return;

    // Движение котейки
    let nextX = player.x + joystick.dirX * player.speed;
    let nextY = player.y + joystick.dirY * player.speed;

    // Простая проверка коллизий со стенами (по-бомжатски, но работает)
    let gridX = Math.floor(nextX / tileSize);
    let gridY = Math.floor(nextY / tileSize);
    
    if (map[gridY] && map[gridY][gridX] === 0) {
        player.x = nextX;
        player.y = nextY;
    }

    // Анимация удара топором (крутим секиру на 360 градусов)
    if (player.isAttacking) {
        player.weaponAngle += 0.2;
        player.attackTimer++;
        if (player.attackTimer > 30) {
            player.isAttacking = false;
            player.weaponAngle = 0;
        }
    }
}

// Отрисовка всего дерьма на экран
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Рисуем карту
    for (let r = 0; r < map.length; r++) {
        for (let c = 0; c < map[r].length; c++) {
            if (map[r][c] === 1) {
                ctx.drawImage(imgWall, c * tileSize, r * tileSize, tileSize, tileSize);
            } else {
                ctx.drawImage(imgFloor, c * tileSize, r * tileSize, tileSize, tileSize);
            }
        }
    }

    // Рисуем игрока (нашего черного кота)
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.drawImage(imgPlayer, -player.size/2, -player.size/2, player.size, player.size);
    
    // Рисуем секиру поверх кота с вращением
    ctx.save();
    ctx.rotate(player.weaponAngle);
    // Сдвиг топора чуть вперед от центра кота
    ctx.drawImage(imgWeapon, 10, -player.size/2, player.size, player.size);
    ctx.restore();

    ctx.restore();

    // Рисуем джойстик на экране
    if (joystick.active) {
        ctx.beginPath();
        ctx.arc(joystick.startX, joystick.startY, joystick.maxRadius, 0, Math.PI*2);
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(joystick.startX + joystick.dirX*40, joystick.startY + joystick.dirY*40, 20, 0, Math.PI*2);
        ctx.fillStyle = "rgba(255,59,48,0.7)";
        ctx.fill();
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
```
