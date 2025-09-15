import React, { useEffect, useState, useRef } from 'react';

/**
 * Componente SpaceInvaders
 * Props:
 * - canvasRef: referencia al canvas donde se dibuja el juego
 * - player1, player2: nombres de los jugadores
 * - numPlayers: cantidad de jugadores (1 o 2)
 * - onGameOver: función callback para finalizar la partida y pasar los puntajes
 */
function SpaceInvaders({ canvasRef, player1, player2, numPlayers, onGameOver }) {
    // Mensaje de estado (Game Over, cambio de turno, etc.)
    const [message, setMessage] = useState('');
    // Nivel actual del juego
    const [level, setLevel] = useState(1);
    // Jugador activo (1 o 2)
    const [activePlayer, setActivePlayer] = useState(1);
    // Puntajes y niveles de ambos jugadores
    const gameStats = useRef({ p1: { score: 0, level: 1 }, p2: { score: 0, level: 1 } });

    useEffect(() => {
        // Obtiene el contexto del canvas
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        // Variables de juego
        const keys = {};
        let bullets = [], invaderBullets = [];
        let invaders = [];
        let frame = 0;
        let invaderDirection = 1;
        let framesToMoveInvaders = Math.max(10, 60 - (level * 5));

        // Clase para el jugador
        class Player {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.width = 50;
                this.height = 20;
                this.speed = 5;
                this.color = color;
                this.lives = 3;
                this.invincible = false;
                this.shootCooldown = 0;
            }
            draw() {
                // Parpadea si está invencible
                if (this.invincible && frame % 10 < 5) return;
                ctx.fillStyle = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height);
            }
            update() {
                if (this.shootCooldown > 0) this.shootCooldown--;
            }
            hit() {
                if (this.invincible) return;
                this.lives--;
                this.invincible = true;
                setTimeout(() => { this.invincible = false; }, 1500);
            }
        }

        // Clase para balas
        class Bullet {
            constructor(x, y, speed) {
                this.x = x;
                this.y = y;
                this.width = 5;
                this.height = 10;
                this.speed = speed;
            }
            draw() {
                ctx.fillStyle = this.speed < 0 ? 'white' : '#ff4747';
                ctx.fillRect(this.x, this.y, this.width, this.height);
            }
            update() {
                this.y += this.speed;
            }
        }

        // Clase para los invasores
        class Invader {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.width = 30;
                this.height = 20;
            }
            draw() {
                ctx.fillStyle = 'lime';
                ctx.fillRect(this.x, this.y, this.width, this.height);
            }
        }

        // Inicializa los invasores para el nivel actual
        function setupLevel(currentLevel) {
            invaders = [];
            for (let i = 0; i < 5; i++) {
                for (let j = 0; j < 10; j++) {
                    invaders.push(new Invader(j * 40 + (canvas.width / 2 - 200), i * 30 + 50));
                }
            }
        }

        // Maneja el movimiento y disparo del jugador
        function handlePlayerMovement() {
            if (keys['a'] && currentPlayerInstance.x > 0)
                currentPlayerInstance.x -= currentPlayerInstance.speed;
            if (keys['d'] && currentPlayerInstance.x < canvas.width - currentPlayerInstance.width)
                currentPlayerInstance.x += currentPlayerInstance.speed;
            if ((keys['w'] || keys[' ']) && currentPlayerInstance.shootCooldown === 0 && currentPlayerInstance.lives > 0) {
                bullets.push(new Bullet(currentPlayerInstance.x + currentPlayerInstance.width / 2 - 2.5, currentPlayerInstance.y, -7));
                currentPlayerInstance.shootCooldown = 20;
            }
        }

        // Actualiza el movimiento de los invasores y sus disparos
        function updateInvaders() {
            if (frame % framesToMoveInvaders === 0) {
                let wallHit = false;
                if (level === 1) {
                    invaders.forEach(invader => invader.x += 10 * invaderDirection);
                } else {
                    invaders.forEach(invader => {
                        if (Math.random() < 0.3) {
                            invader.x += 15 * (Math.random() < 0.5 ? -1 : 1);
                        }
                    });
                }
                invaders.forEach(invader => {
                    if (invader.x <= 0 || invader.x >= canvas.width - invader.width) wallHit = true;
                });
                if (wallHit) {
                    invaderDirection *= -1;
                    invaders.forEach(invader => invader.y += 25);
                }
            }
            // Disparo aleatorio de invasores
            if (Math.random() < 0.01 && invaders.length > 0) {
                const shootingInvader = invaders[Math.floor(Math.random() * invaders.length)];
                invaderBullets.push(new Bullet(shootingInvader.x + shootingInvader.width / 2 - 2.5, shootingInvader.y + shootingInvader.height, 5));
            }
        }

        // Actualiza las balas del jugador y de los invasores
        function updateBullets() {
            bullets.forEach((b, i) => { b.update(); if (b.y < 0) bullets.splice(i, 1); });
            invaderBullets.forEach((b, i) => { b.update(); if (b.y > canvas.height) invaderBullets.splice(i, 1); });
        }

        // Verifica colisiones entre balas, invasores y jugador
        function checkCollisions() {
            // Colisión bala-jugador
            bullets.forEach((bullet, bIndex) => {
                invaders.forEach((invader, iIndex) => {
                    if (bullet.x < invader.x + invader.width && bullet.x + bullet.width > invader.x &&
                        bullet.y < invader.y + invader.height && bullet.y + bullet.height > invader.y) {
                        // Suma puntaje al jugador activo
                        if (activePlayer === 1) gameStats.current.p1.score += 10;
                        else gameStats.current.p2.score += 10;
                        invaders.splice(iIndex, 1);
                        bullets.splice(bIndex, 1);
                    }
                });
            });
            // Colisión bala-invasor
            invaderBullets.forEach((bullet, bIndex) => {
                if (currentPlayerInstance.lives > 0 && bullet.x < currentPlayerInstance.x + currentPlayerInstance.width && bullet.x + bullet.width > currentPlayerInstance.x &&
                    bullet.y < currentPlayerInstance.y + currentPlayerInstance.height && bullet.y + bullet.height > currentPlayerInstance.y) {
                    currentPlayerInstance.hit();
                    invaderBullets.splice(bIndex, 1);
                }
            });
        }

        // Dibuja la interfaz de usuario (puntajes, nivel, vidas)
        function drawUI() {
            ctx.fillStyle = 'white';
            ctx.font = '20px Orbitron';
            ctx.fillText(`${player1}: ${gameStats.current.p1.score}`, 20, 30);
            if (numPlayers === 2) {
                const p2Text = `${player2}: ${gameStats.current.p2.score}`;
                ctx.fillText(p2Text, canvas.width - ctx.measureText(p2Text).width - 20, 30);
            }
            const levelText = `Nivel: ${level}`;
            ctx.fillText(levelText, canvas.width / 2 - ctx.measureText(levelText).width / 2, 30);
            const livesText = `Vidas: ${currentPlayerInstance.lives > 0 ? currentPlayerInstance.lives : 0}`;
            ctx.fillText(livesText, canvas.width / 2 - ctx.measureText(livesText).width / 2, 60);
        }

        // Inicializa el nivel y el jugador activo
        setupLevel(level);
        const currentPlayerInstance = new Player(canvas.width / 2 - 25, canvas.height - 40, activePlayer === 1 ? 'cyan' : 'magenta');

        // Actualiza el estado del juego en cada frame
        function update() {
            frame++;
            handlePlayerMovement();
            currentPlayerInstance.update();
            updateBullets();
            updateInvaders();
            checkCollisions();

            // Si se completan todos los invasores, pasa al siguiente nivel
            if (invaders.length === 0 && !message) {
                setMessage(`Nivel ${level} Completado`);
                setTimeout(() => {
                    setLevel(prevLevel => prevLevel + 1);
                    setMessage('');
                }, 2000);
            }

            // Si el jugador pierde todas las vidas, termina la partida o cambia de turno
            if (currentPlayerInstance.lives <= 0 && !message) {
                if (activePlayer === 1) gameStats.current.p1.level = level;
                else gameStats.current.p2.level = level;

                if (numPlayers === 1) {
                    setMessage('GAME OVER');
                    setTimeout(() => onGameOver(gameStats.current.p1.score, gameStats.current.p2.score), 2000);
                } else if (numPlayers === 2) {
                    if (activePlayer === 1) {
                        setMessage(`Turno de ${player2}`);
                        setTimeout(() => {
                            setLevel(1);
                            setActivePlayer(2);
                            setMessage('');
                        }, 2000);
                    } else {
                        setMessage('GAME OVER');
                        setTimeout(() => onGameOver(gameStats.current.p1.score, gameStats.current.p2.score), 2000);
                    }
                }
            }
        }

        // Dibuja todos los elementos del juego
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (currentPlayerInstance.lives > 0) currentPlayerInstance.draw();
            bullets.forEach(b => b.draw());
            invaderBullets.forEach(b => b.draw());
            invaders.forEach(i => i.draw());
            drawUI();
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
    }, [canvasRef, player1, player2, numPlayers, onGameOver, message, level, activePlayer]);

    // Muestra mensaje de estado si corresponde
    return message ? <div className="game-over">{message}</div> : null;
}

export default SpaceInvaders;