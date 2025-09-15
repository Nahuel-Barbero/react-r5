import React, { useState } from 'react';

// Pantalla final que muestra puntajes y permite guardar en la base de datos
function GameOverScreen({ onRestart, onGoToMenu, player1, player2, numPlayers, score1, score2, game }) {
    // Determina el ganador si son dos jugadores
    let winnerText = '';
    if (numPlayers === 2) {
        if (score1 > score2) winnerText = `¡Ganó ${player1}!`;
        else if (score2 > score1) winnerText = `¡Ganó ${player2}!`;
        else winnerText = '¡Empate!';
    }

    // Estados para mostrar mensajes de guardado
    const [saved, setSaved] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [saveSuccess, setSaveSuccess] = useState('');

    // Guarda el puntaje en la base de datos usando la API
    const handleSaveScore = async () => {
        setSaveError('');
        setSaveSuccess('');
        try {
            // Guarda el puntaje del jugador 1
            const res1 = await fetch('http://localhost:4000/api/puntaje', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jugador: player1,
                    juego: game,
                    puntaje: score1
                })
            });
            if (!res1.ok) throw new Error('Error al guardar puntaje');
            // Si hay jugador 2, guarda también
            if (numPlayers === 2) {
                const res2 = await fetch('http://localhost:4000/api/puntaje', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        jugador: player2,
                        juego: game,
                        puntaje: score2
                    })
                });
                if (!res2.ok) throw new Error('Error al guardar puntaje de jugador 2');
            }
            setSaved(true);
            setSaveSuccess('¡Puntaje guardado correctamente!');
        } catch (err) {
            setSaveError('No se pudo guardar el puntaje. ¿Está el backend iniciado?');
        }
    };

    return (
        <div className="login-container">
            <h1>GAME OVER</h1>
            <div style={{ marginBottom: 20 }}>
                <div>{player1}: <strong>{score1}</strong></div>
                {numPlayers === 2 && (
                    <div>{player2}: <strong>{score2}</strong></div>
                )}
                {numPlayers === 2 && (
                    <div style={{ marginTop: 10, fontSize: '1.2em', color: '#00ffff' }}>{winnerText}</div>
                )}
            </div>
            {/* Mensajes de error o éxito al guardar */}
            {saveError && <div style={{ color: '#ff4747', marginBottom: 10 }}>{saveError}</div>}
            {saveSuccess && <div style={{ color: '#00ff00', marginBottom: 10 }}>{saveSuccess}</div>}
            <div>
                <button onClick={onRestart}>
                    Volver a jugar
                </button>
                <button onClick={onGoToMenu}>
                    Volver al menú
                </button>
                <button onClick={handleSaveScore} disabled={saved} style={{ marginLeft: 10 }}>
                    {saved ? 'Guardado' : 'Guardar puntaje'}
                </button>
            </div>
        </div>
    );
}

export default GameOverScreen;