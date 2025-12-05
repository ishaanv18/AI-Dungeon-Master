import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CLASSES = ['Warrior', 'Mage', 'Rogue', 'Paladin', 'Bard'];
const THEMES = ['Fantasy', 'Sci-Fi', 'Cyberpunk', 'Horror', 'Mystery'];
const TRAITS = ['Strong', 'Intelligent', 'Charismatic', 'Stealthy', 'Lucky', 'Brave', 'Wise', 'Quick'];

const CharacterCreation = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        characterClass: CLASSES[0],
        theme: THEMES[0],
        duration: 'Medium',
        traits: []
    });
    const [loading, setLoading] = useState(false);

    const handleTraitToggle = (trait) => {
        setFormData(prev => {
            const traits = prev.traits.includes(trait)
                ? prev.traits.filter(t => t !== trait)
                : prev.traits.length < 2 ? [...prev.traits, trait] : prev.traits;
            return { ...prev, traits };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const userId = "user-" + Math.floor(Math.random() * 10000);

        try {
            const response = await fetch(`https://ai-dungeon-master-hw1q.onrender.com/api/game/start?userId=${userId}&theme=${formData.theme}&duration=${formData.duration}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    characterClass: formData.characterClass,
                    traits: formData.traits,
                    stats: { Strength: 10, Intelligence: 10 },
                    health: 100,
                    maxHealth: 100
                })
            });

            if (response.ok) {
                const story = await response.json();
                navigate(`/game/${story.id}`);
            } else {
                alert("Failed to start game!");
            }
        } catch (err) {
            console.error(err);
            alert("Error generating story. Is backend running?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container fade-in" style={{
            maxWidth: '900px',
            margin: '0 auto',
            textAlign: 'center',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1rem'
        }}>
            {/* Logo Section - Smaller */}
            <div className="logo-container" style={{ transform: 'scale(0.6)', marginBottom: '0', marginTop: '-20px' }}>
                <div className="logo-aura"></div>
                <img src="/logo.jpg" alt="AI Dungeon Master" className="logo-image" />
                <div className="sparkle" style={{ top: '10%', left: '10%', animationDelay: '0s' }}></div>
                <div className="sparkle" style={{ bottom: '15%', right: '20%', animationDelay: '1s' }}></div>
            </div>

            <div className="card slide-in" style={{
                background: 'rgba(10, 10, 20, 0.6)',
                backdropFilter: 'blur(16px)',
                border: '1px solid var(--accent-glow)',
                boxShadow: '0 0 40px rgba(0,0,0,0.5), inset 0 0 20px rgba(138, 43, 226, 0.1)',
                padding: '1.5rem 2rem', // Reduced padding
                borderRadius: '20px',
                width: '100%',
                maxWidth: '700px'
            }}>
                <h2 className="glow-text" style={{
                    textAlign: 'center',
                    marginBottom: '1rem', // Reduced margin
                    fontSize: '1.8rem',
                    letterSpacing: '2px',
                    textTransform: 'uppercase',
                    marginTop: 0
                }}>
                    Configure Your Destiny
                </h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}> {/* Reduced gap */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1rem' }}>Character Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder="Enter your hero's name..."
                            style={{
                                width: '100%',
                                padding: '10px', // Reduced padding
                                borderRadius: '8px',
                                border: '1px solid rgba(138, 43, 226, 0.3)',
                                background: 'rgba(0,0,0,0.4)',
                                color: 'white',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'all 0.3s'
                            }}
                            onFocus={(e) => e.target.style.boxShadow = '0 0 15px var(--accent-glow)'}
                            onBlur={(e) => e.target.style.boxShadow = 'none'}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1rem' }}>Theme</label>
                            <select
                                value={formData.theme}
                                onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(138, 43, 226, 0.3)',
                                    background: 'rgba(0,0,0,0.4)',
                                    color: 'white',
                                    fontSize: '0.95rem',
                                    outline: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                {THEMES.map(t => <option key={t} value={t} style={{ background: '#111' }}>{t}</option>)}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1.1rem' }}>Class</label>
                            <select
                                value={formData.characterClass}
                                onChange={(e) => setFormData({ ...formData, characterClass: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(138, 43, 226, 0.3)',
                                    background: 'rgba(0,0,0,0.4)',
                                    color: 'white',
                                    fontSize: '0.95rem',
                                    outline: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                {CLASSES.map(c => <option key={c} value={c} style={{ background: '#111' }}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1rem' }}>Adventure Length</label>
                        <select
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '10px',
                                borderRadius: '8px',
                                border: '1px solid rgba(138, 43, 226, 0.3)',
                                background: 'rgba(0,0,0,0.4)',
                                color: 'white',
                                fontSize: '0.95rem',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="Short" style={{ background: '#111' }}>Short (Quick Quest)</option>
                            <option value="Medium" style={{ background: '#111' }}>Medium (Standard Adventure)</option>
                            <option value="Epic" style={{ background: '#111' }}>Epic (Grand Campaign)</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '0.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1rem' }}>Traits (Pick 2)</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                            {TRAITS.map(trait => (
                                <span
                                    key={trait}
                                    onClick={() => handleTraitToggle(trait)}
                                    style={{
                                        padding: '6px 14px', // Compact pills
                                        borderRadius: '20px',
                                        background: formData.traits.includes(trait) ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
                                        color: formData.traits.includes(trait) ? 'white' : '#aaa',
                                        cursor: 'pointer',
                                        border: formData.traits.includes(trait) ? '1px solid var(--accent-glow)' : '1px solid rgba(255,255,255,0.1)',
                                        boxShadow: formData.traits.includes(trait) ? '0 0 10px var(--accent-glow)' : 'none',
                                        transition: 'all 0.3s ease',
                                        fontSize: '0.85rem',
                                        userSelect: 'none'
                                    }}
                                >
                                    {trait}
                                </span>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: 'linear-gradient(45deg, var(--accent-color), #4b0082)',
                            fontSize: '1.1rem',
                            letterSpacing: '1px',
                            marginTop: '0.5rem',
                            boxShadow: '0 0 20px var(--accent-glow)',
                            borderRadius: '10px'
                        }}
                    >
                        {loading ? 'Consulting the Spirits...' : 'BEGIN ADVENTURE'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CharacterCreation;
