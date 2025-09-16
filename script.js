// 游戏变量
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const pauseBtn = document.getElementById('pause-btn');
const scoreElement = document.getElementById('score');
const speedUpBtn = document.getElementById('speed-up');
const speedDownBtn = document.getElementById('speed-down');
const speedValueElement = document.getElementById('speed-value');

// 游戏设置
const gridSize = 20;
const tileCount = canvas.width / gridSize;
let speed = 7;
const minSpeed = 3;
const maxSpeed = 15;

// 蛇的初始位置和速度
let snake = [
    { x: 10, y: 10 }
];
let velocityX = 0;
let velocityY = 0;
let nextVelocityX = 0;
let nextVelocityY = 0;

// 食物位置
let foodX = 5;
let foodY = 5;

// 游戏状态
let gameStarted = false;
let gameOver = false;
let gamePaused = false;
let score = 0;

// 初始化游戏
function init() {
    document.addEventListener('keydown', changeDirection);
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    pauseBtn.addEventListener('click', togglePause);
    speedUpBtn.addEventListener('click', increaseSpeed);
    speedDownBtn.addEventListener('click', decreaseSpeed);
    
    // 初始绘制游戏界面
    drawGame();
}

// 增加游戏速度
function increaseSpeed() {
    if (speed < maxSpeed) {
        speed++;
        updateSpeedDisplay();
    }
}

// 减少游戏速度
function decreaseSpeed() {
    if (speed > minSpeed) {
        speed--;
        updateSpeedDisplay();
    }
}

// 更新速度显示
function updateSpeedDisplay() {
    speedValueElement.textContent = speed;
}

// 开始游戏
function startGame() {
    if (!gameStarted && !gameOver) {
        gameStarted = true;
        nextVelocityX = 1;
        nextVelocityY = 0;
        gameLoop();
    }
}

// 重新开始游戏
function restartGame() {
    snake = [{ x: 10, y: 10 }];
    velocityX = 0;
    velocityY = 0;
    nextVelocityX = 0;
    nextVelocityY = 0;
    foodX = Math.floor(Math.random() * tileCount);
    foodY = Math.floor(Math.random() * tileCount);
    gameStarted = false;
    gameOver = false;
    gamePaused = false;
    score = 0;
    scoreElement.textContent = score;
    pauseBtn.textContent = '暂停游戏';
    drawGame();
}

// 暂停/继续游戏
function togglePause() {
    if (!gameStarted || gameOver) return;
    
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? '继续游戏' : '暂停游戏';
    
    if (!gamePaused) {
        gameLoop();
    }
}

// 游戏主循环
function gameLoop() {
    if (gameOver || gamePaused) return;
    
    setTimeout(function() {
        clearCanvas();
        moveSnake();
        drawFood();
        drawSnake();
        checkCollision();
        
        if (gameStarted && !gameOver && !gamePaused) {
            gameLoop();
        }
    }, 1000 / speed);
}

// 清除画布
function clearCanvas() {
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    // 绘制垂直线
    for (let i = 0; i <= canvas.width; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    
    // 绘制水平线
    for (let i = 0; i <= canvas.height; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
}

// 绘制蛇
function drawSnake() {
    // 绘制蛇身
    for (let i = 0; i < snake.length; i++) {
        // 为蛇身创建渐变色
        const gradient = ctx.createLinearGradient(
            snake[i].x * gridSize, 
            snake[i].y * gridSize, 
            snake[i].x * gridSize + gridSize, 
            snake[i].y * gridSize + gridSize
        );
        
        if (i === 0) {
            // 蛇头颜色
            gradient.addColorStop(0, '#27ae60');
            gradient.addColorStop(1, '#2ecc71');
        } else {
            // 蛇身颜色
            gradient.addColorStop(0, '#2ecc71');
            gradient.addColorStop(1, '#3498db');
        }
        
        ctx.fillStyle = gradient;
        
        // 绘制圆角矩形作为蛇的身体部分
        const radius = 8;
        const x = snake[i].x * gridSize;
        const y = snake[i].y * gridSize;
        const width = gridSize - 2;
        const height = gridSize - 2;
        
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
        
        // 绘制蛇头的眼睛
        if (i === 0) {
            ctx.fillStyle = '#fff';
            // 根据移动方向绘制眼睛
            if (velocityX === 1) { // 向右
                ctx.beginPath();
                ctx.arc(x + width - 5, y + 7, 3, 0, Math.PI * 2);
                ctx.arc(x + width - 5, y + height - 7, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(x + width - 4, y + 7, 1.5, 0, Math.PI * 2);
                ctx.arc(x + width - 4, y + height - 7, 1.5, 0, Math.PI * 2);
                ctx.fill();
            } else if (velocityX === -1) { // 向左
                ctx.beginPath();
                ctx.arc(x + 5, y + 7, 3, 0, Math.PI * 2);
                ctx.arc(x + 5, y + height - 7, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(x + 4, y + 7, 1.5, 0, Math.PI * 2);
                ctx.arc(x + 4, y + height - 7, 1.5, 0, Math.PI * 2);
                ctx.fill();
            } else if (velocityY === -1) { // 向上
                ctx.beginPath();
                ctx.arc(x + 7, y + 5, 3, 0, Math.PI * 2);
                ctx.arc(x + width - 7, y + 5, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(x + 7, y + 4, 1.5, 0, Math.PI * 2);
                ctx.arc(x + width - 7, y + 4, 1.5, 0, Math.PI * 2);
                ctx.fill();
            } else if (velocityY === 1) { // 向下
                ctx.beginPath();
                ctx.arc(x + 7, y + height - 5, 3, 0, Math.PI * 2);
                ctx.arc(x + width - 7, y + height - 5, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(x + 7, y + height - 4, 1.5, 0, Math.PI * 2);
                ctx.arc(x + width - 7, y + height - 4, 1.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}

// 移动蛇
function moveSnake() {
    // 更新速度
    velocityX = nextVelocityX;
    velocityY = nextVelocityY;
    
    // 创建新的蛇头
    const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (snake[0].x === foodX && snake[0].y === foodY) {
        // 增加分数
        score++;
        scoreElement.textContent = score;
        
        // 增加速度
        if (score % 5 === 0 && speed < 15) {
            speed++;
        }
        
        // 生成新的食物
        generateFood();
    } else {
        // 如果没有吃到食物，移除蛇尾
        snake.pop();
    }
}

// 改变方向
function changeDirection(event) {
    // 如果游戏暂停，不改变方向
    if (gamePaused) return;
    
    // 防止反向移动
    switch(event.key) {
        case 'ArrowUp':
            if (velocityY !== 1) {
                nextVelocityX = 0;
                nextVelocityY = -1;
            }
            break;
        case 'ArrowDown':
            if (velocityY !== -1) {
                nextVelocityX = 0;
                nextVelocityY = 1;
            }
            break;
        case 'ArrowLeft':
            if (velocityX !== 1) {
                nextVelocityX = -1;
                nextVelocityY = 0;
            }
            break;
        case 'ArrowRight':
            if (velocityX !== -1) {
                nextVelocityX = 1;
                nextVelocityY = 0;
            }
            break;
        case ' ': // 空格键暂停/继续游戏
            togglePause();
            break;
    }
}

// 绘制食物
function drawFood() {
    const x = foodX * gridSize;
    const y = foodY * gridSize;
    const radius = (gridSize - 2) / 2;
    
    // 创建食物的渐变色
    const gradient = ctx.createRadialGradient(
        x + radius, y + radius, radius * 0.3,
        x + radius, y + radius, radius
    );
    gradient.addColorStop(0, '#e74c3c');
    gradient.addColorStop(1, '#c0392b');
    
    ctx.fillStyle = gradient;
    
    // 绘制圆形食物
    ctx.beginPath();
    ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // 添加高光效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(x + radius - 2, y + radius - 2, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
}

// 生成新的食物
function generateFood() {
    let newFoodX, newFoodY;
    let foodOnSnake;
    
    // 确保食物不会生成在蛇身上
    do {
        foodOnSnake = false;
        newFoodX = Math.floor(Math.random() * tileCount);
        newFoodY = Math.floor(Math.random() * tileCount);
        
        // 检查是否与蛇身重叠
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === newFoodX && snake[i].y === newFoodY) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    foodX = newFoodX;
    foodY = newFoodY;
}

// 检查碰撞
function checkCollision() {
    // 检查是否撞墙
    if (snake[0].x < 0 || snake[0].x >= tileCount || snake[0].y < 0 || snake[0].y >= tileCount) {
        gameOver = true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (snake[0].x === snake[i].x && snake[0].y === snake[i].y) {
            gameOver = true;
            break;
        }
    }
    
    // 游戏结束处理
    if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Microsoft YaHei';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 30);
        
        ctx.font = '20px Microsoft YaHei';
        ctx.fillText('最终得分: ' + score, canvas.width / 2, canvas.height / 2 + 10);
        ctx.fillText('点击"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 50);
    }
}

// 绘制游戏
function drawGame() {
    clearCanvas();
    if (!gameStarted && !gameOver) {
        // 显示开始游戏提示
        ctx.font = '24px Microsoft YaHei';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('点击"开始游戏"按钮开始', canvas.width / 2, canvas.height / 2);
    } else if (gamePaused) {
        // 显示暂停状态
        drawFood();
        drawSnake();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Microsoft YaHei';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('游戏已暂停', canvas.width / 2, canvas.height / 2);
        ctx.font = '18px Microsoft YaHei';
        ctx.fillText('点击"继续游戏"按钮或按空格键继续', canvas.width / 2, canvas.height / 2 + 40);
    } else {
        drawFood();
        drawSnake();
    }
}

// 当页面加载完成后初始化游戏
window.onload = function() {
    init();
    generateFood();
};
