import React, { useState } from 'react';

// Pantalla de inicio para ingresar jugadores y elegir juego
function Login({ onStartGame, onShowRanking }) {
    const [player1, setPlayer1] = useState('');
    const [player2, setPlayer2] = useState('');
    const [numPlayers, setNumPlayers] = useState(1);
    const [error, setError] = useState('');

    // Valida los nombres antes de iniciar el juego
    const handleStart = (game) => {
        setError('');
        if (!player1) {
            setError('Ingresa el nombre del jugador 1');
            return;
        }
        if (numPlayers === 2 && !player2) {
            setError('Ingresa el nombre del jugador 2');
            return;
        }
        onStartGame(player1, player2, numPlayers, game);
    };

    return (
        <div className="login-container">
            <h1>Arcade Games</h1>
            {/* Mensaje de error si falta nombre */}
            {error && <div style={{ color: '#ff4747', marginBottom: 10 }}>{error}</div>}
            <label>Jugador 1:</label>
            <input
                type="text"
                className="player-input"
                value={player1}
                onChange={e => setPlayer1(e.target.value)}
            />
            <br />
            <label>
                <input
                    type="radio"
                    checked={numPlayers === 1}
                    onChange={() => setNumPlayers(1)}
                />
                1 Jugador
            </label>
            <label>
                <input
                    type="radio"
                    checked={numPlayers === 2}
                    onChange={() => setNumPlayers(2)}
                />
                2 Jugadores
            </label>
            {/* Input para jugador 2 si corresponde */}
            {numPlayers === 2 && (
                <>
                    <br />
                    <label>Jugador 2:</label>
                    <input
                        type="text"
                        className="player-input"
                        value={player2}
                        onChange={e => setPlayer2(e.target.value)}
                    />
                </>
            )}
            <br />
            {/* Botones para elegir juego */}
            <button onClick={() => handleStart('space-invaders')}>Space Invaders</button>
            <button onClick={() => handleStart('1942')}>1942</button>
            <br /><br />
            {/* Botón para ver el ranking */}
            <button onClick={onShowRanking}>Ranking</button>
        </div>
    );
}

export default Login;