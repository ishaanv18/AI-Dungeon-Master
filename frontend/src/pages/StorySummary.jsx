import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const StorySummary = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { history, story } = location.state || { history: [], story: null };

    if (!history || history.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '20vh' }}>
                <h2 className="glow-text">No story to tell...</h2>
                <button onClick={() => navigate('/')} className="primary-btn">Return Home</button>
            </div>
        );
    }

    return (
        <div className="container fade-in" style={{
            maxWidth: '900px',
            margin: '0 auto',
            padding: '2rem',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 className="glow-text" style={{ fontSize: '3rem', marginBottom: '1rem' }}>The Legend of {story?.character?.name || 'the Hero'}</h1>
                <p style={{ color: '#aaa', fontStyle: 'italic' }}>An adventure in the realm of {story?.theme || 'Fantasy'}</p>
            </div>

            <div className="glass-panel" style={{
                flex: 1,
                overflowY: 'auto',
                padding: '3rem',
                borderRadius: '10px',
                background: 'rgba(0,0,0,0.6)',
                border: '1px solid rgba(138, 43, 226, 0.3)',
                boxShadow: '0 0 50px rgba(0,0,0,0.5)',
                fontFamily: 'var(--font-main)',
                lineHeight: '1.8',
                color: '#e0e0e0'
            }}>
                {history.map((entry, index) => (
                    <div key={index} style={{ marginBottom: '1.5rem' }}>
                        {entry.type === 'ai' ? (
                            <p style={{ textAlign: 'justify' }}>{entry.text}</p>
                        ) : (
                            <p style={{
                                color: 'var(--accent-color)',
                                fontWeight: 'bold',
                                borderLeft: '3px solid var(--accent-color)',
                                paddingLeft: '10px',
                                margin: '1.5rem 0'
                            }}>
                                ➤ {entry.text}
                            </p>
                        )}
                    </div>
                ))}

                <div style={{ textAlign: 'center', marginTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2rem' }}>
                    <span className="sparkle" style={{ display: 'inline-block' }}></span>
                    <span style={{ margin: '0 10px', fontStyle: 'italic', color: '#888' }}>The End</span>
                    <span className="sparkle" style={{ display: 'inline-block' }}></span>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                <button onClick={() => navigate('/')} style={{
                    padding: '12px 30px',
                    borderRadius: '30px',
                    background: 'linear-gradient(45deg, var(--accent-color), #6441a5)',
                    border: 'none',
                    color: 'white',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                    boxShadow: '0 0 20px rgba(138, 43, 226, 0.4)'
                }}>
                    Start New Adventure
                </button>
            </div>
        </div>
    );
};

export default StorySummary;
