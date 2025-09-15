import React from 'react';
import SpaceInvaders from './SpaceInvaders';
import Game1942 from './Game1942';

// Componente que contiene el canvas y el juego seleccionado
function GameContainer({ game, player1, player2, numPlayers, onGameOver }) {
    const canvasRef = React.useRef(null);

    return (
        <div className="game-wrapper">
            {/* Título del juego */}
            <h2>{game === 'space-invaders' ? 'Space Invaders' : '1942'}</h2>
            {/* Canvas donde se dibuja el juego */}
            <canvas ref={canvasRef} width="800" height="600"></canvas>
            
            {/* Renderiza el juego seleccionado */}
            {game === 'space-invaders' && (
                <SpaceInvaders 
                    canvasRef={canvasRef} 
                    player1={player1} 
                    player2={player2}
                    numPlayers={numPlayers}
                    onGameOver={onGameOver}
                />
            )}
            
            {game === '1942' && (
                <Game1942 
                    canvasRef={canvasRef} 
                    player1={player1} 
                    player2={player2}
                    numPlayers={numPlayers}
                    onGameOver={onGameOver}
                />
            )}
        </div>
    );
}

export default GameContainer;