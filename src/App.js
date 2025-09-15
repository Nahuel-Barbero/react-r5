import React, { useState } from 'react';
import './index.css';

// Importa los componentes principales
import Login from './COMPONENTS/Login';
import GameContainer from './COMPONENTS/GameContainer';
import GameOverScreen from './COMPONENTS/GameOverScreen';
import RankingScreen from './COMPONENTS/RankingScreen';

// Componente principal de la app
function App() {
    // Estados para la sesión de juego, puntajes y pantalla actual
    const [gameSession, setGameSession] = useState(null);
    const [activeGame, setActiveGame] = useState(null);
    const [lastPlayedGame, setLastPlayedGame] = useState(null);
    const [isGameOver, setIsGameOver] = useState(false);
    const [score1, setScore1] = useState(0);
    const [score2, setScore2] = useState(0);
    const [showRanking, setShowRanking] = useState(false);

    // Inicia el juego con los datos de los jugadores
    const handleStartGame = (player1, player2, numPlayers, selectedGame) => {
        setIsGameOver(false);
        setGameSession({ player1, player2, numPlayers });
        setActiveGame(selectedGame);
        setLastPlayedGame(selectedGame);
        setScore1(0);
        setScore2(0);
    };

    // Recibe los puntajes al terminar el juego
    const handleGameOver = (finalScore1 = 0, finalScore2 = 0) => {
        setActiveGame(null);
        setIsGameOver(true);
        setScore1(finalScore1);
        setScore2(finalScore2);
    };

    // Reinicia el juego
    const handleRestart = () => {
        setIsGameOver(false);
        setActiveGame(lastPlayedGame);
    };

    // Vuelve al menú principal
    const handleGoToMenu = () => {
        setGameSession(null);
        setActiveGame(null);
        setLastPlayedGame(null);
        setIsGameOver(false);
        setScore1(0);
        setScore2(0);
    };

    // Muestra el ranking
    const handleShowRanking = () => {
        setShowRanking(true);
    };

    // Cierra el ranking
    const handleCloseRanking = () => {
        setShowRanking(false);
    };

    // Renderiza el contenido según el estado actual
    const renderContent = () => {
        if (showRanking) {
            return <RankingScreen onClose={handleCloseRanking} />;
        }
        if (isGameOver) {
            return (
                <GameOverScreen
                    onRestart={handleRestart}
                    onGoToMenu={handleGoToMenu}
                    player1={gameSession?.player1}
                    player2={gameSession?.player2}
                    numPlayers={gameSession?.numPlayers}
                    score1={score1}
                    score2={score2}
                    game={lastPlayedGame}
                />
            );
        }
        if (gameSession && activeGame) {
            return (
                <GameContainer
                    game={activeGame} 
                    player1={gameSession.player1}
                    player2={gameSession.player2}
                    numPlayers={gameSession.numPlayers}
                    onGameOver={handleGameOver} 
                />
            );
        }
        return <Login onStartGame={handleStartGame} onShowRanking={handleShowRanking} />;
    };

    return (
        <div className="app-container">
            {renderContent()}
        </div>
    );
}

export default App;