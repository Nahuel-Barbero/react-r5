import React, { useEffect, useState } from 'react';

// Pantalla que muestra el ranking de puntajes desde la base de datos
function RankingScreen({ onClose }) {
    const [puntajes, setPuntajes] = useState([]);
    const [error, setError] = useState('');

    // Obtiene los puntajes del backend al montar el componente
    useEffect(() => {
        fetch('http://localhost:4000/api/puntajes')
            .then(res => {
                if (!res.ok) throw new Error('No se pudo conectar al servidor');
                return res.json();
            })
            .then(data => setPuntajes(data))
            .catch(() => setError('No se pudo conectar al servidor. ¿Está el backend iniciado?'));
    }, []);

    return (
        <div className="login-container">
            <h1>Ranking</h1>
            {/* Mensaje de error si no se puede conectar */}
            {error ? (
                <div style={{ color: '#ff4747', marginBottom: 20 }}>{error}</div>
            ) : (
                <table style={{ width: '100%', background: '#222', color: '#fff', borderRadius: 8 }}>
                    <thead>
                        <tr>
                            <th>Jugador</th>
                            <th>Juego</th>
                            <th>Puntaje</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        {puntajes.map(p => (
                            <tr key={p.id}>
                                <td>{p.jugador}</td>
                                <td>{p.juego}</td>
                                <td>{p.puntaje}</td>
                                <td>{new Date(p.fecha).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            <br />
            <button onClick={onClose}>Volver</button>
        </div>
    );
}

export default RankingScreen;