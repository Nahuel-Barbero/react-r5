import React, { useEffect, useState, useRef } from 'react';

/**
 * Componente Game1942
 * Props:
 * - canvasRef: referencia al canvas donde se dibuja el juego
 * - player1, player2: nombres de los jugadores
 * - numPlayers: cantidad de jugadores (1 o 2)
 * - onGameOver: función callback para finalizar la partida y pasar los puntajes
 */

// --- Constantes y Definiciones del Juego ---
const PLAYER_SPEED = 5;
const ENEMY_SPEED = 2;
const LEVEL_UP_SCORE = 10000;
const PLAYER_BULLET_DELAY = 200;
const MAX_PLAYER_BULLETS = 5;

// Tipos de enemigos
const ENEMY_TYPES = {
  NORMAL: { score: 300, health: 1, color: "red", canShoot: false, movement: "straight" },
  SHOOTER: { score: 500, health: 1, color: "orange", canShoot: true, movement: "zigzag", fireRate: 1200 },
  LARGE: { score: 1000, health: 4, color: "gray", canShoot: true, movement: "straight", fireRate: 800 },
  CHASER: { score: 750, health: 1, color: "blue", canShoot: false, movement: "chase", speed: ENEMY_SPEED + 1.5 },
  RED_FORMATION: { score: 500, health: 1, color: "fuchsia", canShoot: false, dropsPowerUp: true, movement: "straight" },
};

// Jefes por nivel
const BOSSES = {
  LEVEL_3: { score: 15000, health: 100, color: "#8A2BE2", width: 150, height: 80, speed: 1.5, fireRate: 400 },
  LEVEL_5: { score: 25000, health: 200, color: "#DC143C", width: 180, height: 100, speed: 2, fireRate: 300 }
};

// Power-ups
const POWER_UPS = {
  DOUBLE_SHOT: { type: "doubleShot", color: "yellow", symbol: "⚡" },
  EXTRA_LIFE: { type: "extraLife", color: "green", symbol: "❤️" },
};

// Función para obtener tipo de enemigo según nivel
const getRandomEnemyType = (level) => {
    const types = ["NORMAL", "NORMAL", "SHOOTER"];
    if (level >= 2) types.push("CHASER");
    if (level >= 4) types.push("LARGE");
    return ENEMY_TYPES[types[Math.floor(Math.random() * types.length)]];
};

export default function Game1942({ canvasRef, player1, player2, numPlayers, onGameOver }) {
  // Mensaje de estado (Game Over, jefe, etc.)
  const [message, setMessage] = useState('');
  // Jugador activo (1 o 2)
  const [activePlayer, setActivePlayer] = useState(1);
  // Puntajes de ambos jugadores
  const scores = useRef({ p1: 0, p2: 0 });
  // Estado de power-up doble disparo
  const [isDoubleShot, setIsDoubleShot] = useState(false);
  // Nivel actual
  const [level, setLevel] = useState(1);
  // Estado de batalla contra jefe
  const [isBossBattle, setIsBossBattle] = useState(false);

  useEffect(() => {
    // Obtiene el contexto del canvas
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Variables de juego
    const keys = {};
    let playerBullets = [], enemyBullets = [], enemies = [], powerUps = [];
    let boss = null;
    let frame = 0;
    let lastPowerUpSpawnTime = 0;

    // Clase para el jugador
    class Player {
        constructor(x, y, color) {
            this.x = x; this.y = y; this.w = 30; this.h = 30; this.speed = PLAYER_SPEED; this.color = color;
            this.lives = 3; this.lastShot = 0; this.invincible = false;
        }
        draw() {
            // Parpadea si está invencible
            if (this.invincible && frame % 10 < 5) return;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(this.x + this.w / 2, this.y);
            ctx.lineTo(this.x, this.y + this.h);
            ctx.lineTo(this.x + this.w, this.y + this.h);
            ctx.closePath();
            ctx.fill();
        }
        hit() {
            if (this.invincible) return;
            this.lives--;
            setIsDoubleShot(false);
            this.invincible = true;
            setTimeout(() => { this.invincible = false; }, 1500);
        }
    }

    // Clase para balas
    class Bullet {
        constructor(x, y, speed, angle = 0) {
            this.x = x; this.y = y; this.w = 4; this.h = 10; this.speed = speed; this.angle = angle;
        }
        draw() {
            ctx.fillStyle = this.speed < 0 ? 'yellow' : 'magenta';
            ctx.fillRect(this.x, this.y, this.w, this.h);
        }
        update() {
            this.x += this.angle * this.speed;
            this.y += this.speed;
        }
    }

    // Clase para enemigos
    class Enemy {
        constructor(x, y, type, speed, hDir) {
            this.x = x; this.y = y; this.w = 30; this.h = 30;
            this.alive = true; this.lastShot = Date.now();
            this.type = type; this.health = type.health; this.speed = speed;
            this.horizontalDirection = hDir;
        }
        draw() {
            if (!this.alive) return;
            ctx.fillStyle = this.type.color;
            ctx.fillRect(this.x, this.y, this.w, this.h);
            if (this.type.health > 1) {
                ctx.fillStyle = "white";
                ctx.font = "14px Orbitron";
                ctx.fillText(this.health, this.x + this.w / 2 - 5, this.y + this.h / 2 + 5);
            }
        }
        update() {
            if (this.alive) {
                if (this.type.movement === "straight") this.y += this.speed;
                else if (this.type.movement === "zigzag") {
                    this.y += this.speed;
                    this.x += (this.speed / 2) * this.horizontalDirection;
                    if (this.x < 0 || this.x + this.w > canvas.width) this.horizontalDirection *= -1;
                } else if (this.type.movement === "chase") {
                    const dx = currentPlayerInstance.x - this.x;
                    const dy = currentPlayerInstance.y - this.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance > 0) {
                        this.x += (dx / distance) * this.speed;
                        this.y += (dy / distance) * this.speed;
                    }
                }
                if (this.y > canvas.height) this.alive = false;
                if (this.type.canShoot && Date.now() - this.lastShot > this.type.fireRate) {
                    enemyBullets.push(new Bullet(this.x + this.w / 2 - 2, this.y + this.h, 5));
                    this.lastShot = Date.now();
                }
            }
        }
    }

    // Instancia del jugador activo
    const currentPlayerInstance = new Player(canvas.width / 2 - 15, canvas.height - 60, activePlayer === 1 ? 'cyan' : 'magenta');
    
    // Inicializa el jefe del nivel
    function spawnBoss(currentLevel) {
        const bossType = currentLevel === 3 ? BOSSES.LEVEL_3 : BOSSES.LEVEL_5;
        boss = {
            ...bossType,
            x: canvas.width / 2 - bossType.width / 2, y: -bossType.height,
            alive: true, lastShot: Date.now(), targetY: 50, direction: 1, maxHealth: bossType.health,
        };
        enemies = [];
        lastPowerUpSpawnTime = Date.now();
    }
    
    // Actualiza el estado del juego en cada frame
    function update() {
        frame++;
        handlePlayerMovementAndShooting();
        if (isBossBattle && boss) updateBoss();
        else updateEnemies();
        updateBulletsAndPowerUps();
        checkCollisions();
        
        // Sube de nivel si se alcanza el puntaje requerido
        const currentScore = activePlayer === 1 ? scores.current.p1 : scores.current.p2;
        if (!isBossBattle && currentScore >= level * LEVEL_UP_SCORE && level < 5) {
            const newLevel = level + 1;
            setLevel(newLevel);
            if (newLevel === 3 || newLevel === 5) {
                setMessage(`¡JEFE DEL NIVEL ${newLevel}!`);
                setTimeout(() => { setIsBossBattle(true); spawnBoss(newLevel); setMessage(''); }, 2000);
            } else {
                 setMessage(`NIVEL ${newLevel}`);
                 setTimeout(() => setMessage(''), 1500);
            }
        }

        // Si el jugador pierde todas las vidas, termina la partida o cambia de turno
        if (currentPlayerInstance.lives <= 0 && !message) {
            if (numPlayers === 1 || activePlayer === 2) {
                setMessage('GAME OVER');
                setTimeout(() => onGameOver(scores.current.p1, scores.current.p2), 2000);
            } else {
                setMessage(`Turno de ${player2}`);
                setTimeout(() => { setActivePlayer(2); setLevel(1); setIsBossBattle(false); setMessage(''); }, 2000);
            }
        }
    }

    // Actualiza el jefe (movimiento, disparos, power-ups)
    function updateBoss() {
        if (!boss || !boss.alive) return;
        if (boss.y < boss.targetY) { boss.y += 1; return; }
        boss.x += boss.speed * boss.direction;
        if (boss.x <= 0 || boss.x + boss.width >= canvas.width) { boss.direction *= -1; }
        if (Date.now() - boss.lastShot > boss.fireRate) {
            enemyBullets.push(new Bullet(boss.x + boss.width / 2 - 2, boss.y + boss.height, 5));
            enemyBullets.push(new Bullet(boss.x, boss.y + boss.height / 2, 5, -0.5));
            enemyBullets.push(new Bullet(boss.x + boss.width, boss.y + boss.height / 2, 5, 0.5));
            boss.lastShot = Date.now();
        }
        // Power-up aleatorio durante la batalla con el jefe
        if (Date.now() - lastPowerUpSpawnTime > 12000) {
            const powerUpKeys = Object.keys(POWER_UPS);
            const randomPowerUp = POWER_UPS[powerUpKeys[Math.floor(Math.random() * powerUpKeys.length)]];
            powerUps.push({ x: Math.random() * (canvas.width - 20), y: -20, w: 20, h: 20, ...randomPowerUp });
            lastPowerUpSpawnTime = Date.now();
        }
    }
    
    // Actualiza los enemigos normales
    function updateEnemies() {
        if (frame % 50 === 0) {
            const type = getRandomEnemyType(level);
            const speed = (type.speed || ENEMY_SPEED) + (level * 0.2);
            enemies.push(new Enemy(
                Math.random() * (canvas.width - 30), -50,
                type, speed, Math.random() > 0.5 ? 1 : -1
            ));
        }

        enemies.forEach(e => e.update());
        enemies = enemies.filter(e => e.alive);
    }
    
    // Maneja el movimiento y disparo del jugador
    function handlePlayerMovementAndShooting() {
        const player = currentPlayerInstance;
        if (keys['w'] || keys['arrowup']) player.y -= player.speed;
        if (keys['s'] || keys['arrowdown']) player.y += player.speed;
        if (keys['a'] || keys['arrowleft']) player.x -= player.speed;
        if (keys['d'] || keys['arrowright']) player.x += player.speed;
        player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
        player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));
        if (keys[' '] || keys['space']) {
            if (playerBullets.length < MAX_PLAYER_BULLETS && Date.now() - player.lastShot > PLAYER_BULLET_DELAY) {
                if (isDoubleShot) {
                    playerBullets.push(new Bullet(player.x, player.y, -7));
                    playerBullets.push(new Bullet(player.x + player.w - 4, player.y, -7));
                } else {
                    playerBullets.push(new Bullet(player.x + player.w / 2 - 2, player.y, -7));
                }
                player.lastShot = Date.now();
            }
        }
    }

    // Actualiza balas y power-ups
    function updateBulletsAndPowerUps() {
        playerBullets.forEach(b => b.update());
        playerBullets = playerBullets.filter(b => b.y + b.h > 0);
        enemyBullets.forEach(b => b.update());
        enemyBullets = enemyBullets.filter(b => b.y < canvas.height);
        powerUps.forEach(p => p.y += 2);
        powerUps = powerUps.filter(p => p.y < canvas.height);
    }
    
    // Verifica colisiones entre balas, enemigos, jefe y jugador
    function checkCollisions() {
      const player = currentPlayerInstance;
      // Colisión bala-enemigo
      playerBullets.forEach(b => {
        enemies.forEach(e => {
          if (e.alive && b.x < e.x + e.w && b.x + b.w > e.x && b.y < e.y + e.h && b.y + b.h > e.y) {
            b.y = -100; e.health -= 1;
            if (e.health <= 0) {
              e.alive = false;
              const scoreToAdd = e.type.score || 10;
              if (activePlayer === 1) scores.current.p1 += scoreToAdd;
              else scores.current.p2 += scoreToAdd;
            }
          }
        });
      });
      // Colisión bala-jefe
      if(isBossBattle && boss && boss.alive) {
          playerBullets.forEach(b => {
              if (b.x < boss.x + boss.width && b.x + b.w > boss.x && b.y < boss.y + boss.height && b.y + b.h > boss.y) {
                  b.y = -100; boss.health -= 1;
                  if (boss.health <= 0) {
                      boss.alive = false;
                      const scoreToAdd = boss.score || 0;
                      if (activePlayer === 1) scores.current.p1 += scoreToAdd;
                      else scores.current.p2 += scoreToAdd;
                      if (level === 5) {
                          setMessage('¡VICTORIA!');
                          setTimeout(() => onGameOver(scores.current.p1, scores.current.p2), 3000);
                      } else {
                          setMessage('¡JEFE DERROTADO!');
                          setTimeout(() => {
                              setIsBossBattle(false);
                              const newLevel = level + 1;
                              setLevel(newLevel);
                              setMessage('');
                          }, 2000);
                      }
                  }
              }
          });
      }
      // Colisión bala-enemigo y enemigo-jugador
      let collision = false;
      enemyBullets = enemyBullets.filter(b => {
          if (b.x < player.x + player.w && b.x + b.w > player.x && b.y < player.y + player.h && b.y + b.h > player.y) {
              collision = true; return false;
          } return true;
      });
      enemies.forEach(e => {
        if (e.alive && e.x < player.x + player.w && e.x + e.w > player.x && e.y < player.y + player.h && e.y + e.h > player.y) {
            collision = true; e.alive = false;
        }
      });
      if (collision) player.hit();
      
      // Colisión power-up-jugador
      powerUps = powerUps.filter(p => {
        if (p.x < player.x + player.w && p.x + p.w > player.x && p.y < player.y + player.h && p.y + p.h > player.y) {
            if (p.type === 'doubleShot') setIsDoubleShot(true);
            else if (p.type === 'extraLife') player.lives++;
            return false;
        } return true;
      });
    }

    // Dibuja todos los elementos del juego
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (currentPlayerInstance.lives > 0) currentPlayerInstance.draw();
        
        playerBullets.forEach(b => b.draw());
        enemyBullets.forEach(b => b.draw());
        enemies.forEach(e => e.draw());
        
        powerUps.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.fillStyle = "black";
            ctx.font = "14px Orbitron";
            ctx.fillText(p.symbol, p.x + 2, p.y + 16);
        });

        if (isBossBattle && boss && boss.alive) drawBoss();
        drawUI();
    }
    
    // Dibuja el jefe y su barra de vida
    function drawBoss() {
        ctx.fillStyle = boss.color;
        ctx.fillRect(boss.x, boss.y, boss.width, boss.height);
        const healthBarWidth = 200;
        const currentHealthWidth = (boss.health / boss.maxHealth) * healthBarWidth;
        ctx.fillStyle = 'red';
        ctx.fillRect((canvas.width - healthBarWidth) / 2, 10, healthBarWidth, 15);
        ctx.fillStyle = 'lime';
        ctx.fillRect((canvas.width - healthBarWidth) / 2, 10, currentHealthWidth, 15);
    }
    
    // Dibuja la interfaz de usuario (puntajes, nivel, vidas)
    function drawUI() {
        ctx.fillStyle = 'white';
        ctx.font = '20px Orbitron';
        ctx.fillText(`${player1}: ${scores.current.p1}`, 20, 30);
        if (numPlayers === 2) {
            const p2Text = `${player2}: ${scores.current.p2}`;
            ctx.fillText(p2Text, canvas.width - ctx.measureText(p2Text).width - 20, 30);
        }
        const livesText = `Vidas: ${currentPlayerInstance.lives > 0 ? currentPlayerInstance.lives : 0}`;
        ctx.fillText(livesText, canvas.width / 2 - ctx.measureText(livesText).width / 2, 30);
        const levelText = `Nivel: ${level}`;
        ctx.fillText(levelText, canvas.width / 2 - ctx.measureText(levelText).width / 2, 60);
    }
    
    // Bucle principal del juego
    function gameLoop() {
        if (message) return;
        update();
        draw();
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    // Listeners para teclas
    const handleKeyDown = (e) => { keys[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e) => { keys[e.key.toLowerCase()] = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    gameLoop();

    // Limpia listeners y animación al desmontar
    return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, [canvasRef, player1, player2, numPlayers, onGameOver, message, activePlayer, isDoubleShot, level, isBossBattle]);

  // Muestra mensaje de estado si corresponde
  return message ? <div className="game-over">{message}</div> : null;
}