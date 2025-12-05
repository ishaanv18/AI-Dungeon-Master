import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const GameInterface = () => {
    const { storyId } = useParams();
    const navigate = useNavigate();
    const [story, setStory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [inputAction, setInputAction] = useState('');
    const [history, setHistory] = useState([]);

    // Voice Interaction State
    const [isListening, setIsListening] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    // Stop speech when component unmounts
    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    useEffect(() => {
        fetchStory();
    }, [storyId]);

    // Text-to-Speech (Narrator)
    const speakText = (text) => {
        if (isMuted || !text) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 0.9;
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(voice => voice.name.includes("Google UK English Male") || voice.name.includes("Male"));
        if (preferredVoice) utterance.voice = preferredVoice;
        window.speechSynthesis.speak(utterance);
    };

    useEffect(() => {
        if (history.length > 0) {
            const lastEntry = history[history.length - 1];
            if (lastEntry.type === 'ai') {
                speakText(lastEntry.text);
            }
        }
    }, [history, isMuted]);

    const toggleListening = () => {
        if (isListening) {
            setIsListening(false);
            return;
        }
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Your browser does not support voice input.");
            return;
        }
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInputAction(transcript);
        };
        recognition.start();
    };

    const fetchStory = async () => {
        try {
            const res = await fetch(`https://ai-dungeon-master-hw1q.onrender.com/api/game/${storyId}`);
            if (res.ok) {
                const data = await res.json();
                setStory(data);
                if (history.length === 0 && data.currentGameState) {
                    setHistory([{ type: 'ai', text: data.currentGameState.narrative }]);
                }
            } else {
                console.error("Failed to load story");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (e) => {
        e.preventDefault();
        if (!inputAction.trim()) return;

        setActionLoading(true);
        const userActionText = inputAction;
        setHistory(prev => [...prev, { type: 'user', text: userActionText }]);
        setInputAction('');

        try {
            const res = await fetch(`https://ai-dungeon-master-hw1q.onrender.com/api/game/${storyId}/turn`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: userActionText })
            });

            if (res.ok) {
                const updatedStory = await res.json();
                setStory(updatedStory);
                setHistory(prev => [...prev, { type: 'ai', text: updatedStory.currentGameState.narrative }]);
            } else {
                setHistory(prev => [...prev, { type: 'error', text: "The DM is silent. (Server Error)" }]);
            }
        } catch (err) {
            setHistory(prev => [...prev, { type: 'error', text: "Connection lost to the DM." }]);
        } finally {
            setActionLoading(false);
        }
    };

    const scrollRef = useRef(null);
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history]);

    // HUD Component - Now a Sidebar
    const HUD = ({ gamestate, character, theme }) => {
        if (!gamestate) return null;
        const hpPercent = (gamestate.hp / gamestate.maxHp) * 100;
        const xpPercent = (gamestate.xp % 1000) / 10; // Assuming 1000 XP per level

        return (
            <div className="hud-panel glass-panel slide-in" style={{
                width: '320px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                padding: '1.5rem',
                borderLeft: '1px solid rgba(138, 43, 226, 0.2)',
                background: 'rgba(5, 5, 10, 0.4)',
                height: '100%',
                overflowY: 'auto'
            }}>
                {/* Character Profile */}
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <div className="glow-box" style={{
                        width: '80px',
                        height: '80px',
                        margin: '0 auto 10px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #2a0845, #6441a5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        boxShadow: '0 0 20px var(--accent-glow)'
                    }}>
                        👤
                    </div>
                    <h3 className="glow-text" style={{ margin: '0 0 5px 0', fontSize: '1.4rem' }}>{character?.name}</h3>
                    <span style={{ color: '#aaa', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '2px' }}>
                        Lvl {gamestate.level} {character?.characterClass}
                    </span>
                </div>

                {/* Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '5px', color: '#ccc' }}>
                            <span>Vitality (HP)</span>
                            <span style={{ color: hpPercent < 30 ? '#ff4d4d' : '#4dff88', fontWeight: 'bold' }}>{gamestate.hp}/{gamestate.maxHp}</span>
                        </div>
                        <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
                            <div style={{
                                width: `${hpPercent}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #ff4d4d, #4dff88)',
                                boxShadow: '0 0 10px rgba(77, 255, 136, 0.5)',
                                transition: 'width 0.5s ease'
                            }}></div>
                        </div>
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '5px', color: '#ccc' }}>
                            <span>Experience (XP)</span>
                            <span style={{ color: '#4da6ff', fontWeight: 'bold' }}>{gamestate.xp}</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
                            <div style={{
                                width: `${xpPercent}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #005c97, #363795)',
                                boxShadow: '0 0 10px rgba(77, 166, 255, 0.5)',
                                transition: 'width 0.5s ease'
                            }}></div>
                        </div>
                    </div>
                </div>

                {/* Inventory Grid */}
                <div>
                    <h4 style={{
                        margin: '0 0 1rem 0',
                        borderBottom: '1px solid rgba(138, 43, 226, 0.3)',
                        paddingBottom: '5px',
                        color: 'var(--accent-color)',
                        fontSize: '1rem',
                        letterSpacing: '1px'
                    }}>
                        INVENTORY
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                        {gamestate.inventory && gamestate.inventory.length > 0 ? (
                            gamestate.inventory.map((item, i) => (
                                <div key={i} title={item} style={{
                                    aspectRatio: '1',
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem',
                                    cursor: 'help',
                                    transition: 'all 0.2s',
                                    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
                                }}
                                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-color)'; e.currentTarget.style.background = 'rgba(138,43,226,0.1)'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                                >
                                    🎒
                                </div>
                            ))
                        ) : (
                            Array(6).fill(null).map((_, i) => (
                                <div key={i} style={{ aspectRatio: '1', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}></div>
                            ))
                        )}
                    </div>
                    {gamestate.inventory && gamestate.inventory.length > 0 &&
                        <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#aaa' }}>
                            {gamestate.inventory.join(", ")}
                        </div>
                    }
                </div>
            </div>
        );
    };

    if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '20vh', color: 'var(--accent-color)' }}>
        <h2 className="pulse-text">Weaving Reality...</h2>
    </div>;

    if (!story) return <div className="container" style={{ textAlign: 'center' }}><h2>Story not found.</h2></div>;

    return (
        <div className="fade-in" style={{
            display: 'flex',
            height: '100vh',
            width: '100vw',
            position: 'absolute',
            top: 0,
            left: 0,
            background: 'radial-gradient(circle at center, #1a0b2e 0%, #000000 100%)',
            overflow: 'hidden'
        }}>
            {/* Left Main Content */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                position: 'relative'
            }}>
                {/* Header */}
                <div style={{
                    padding: '1rem 2rem',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(0,0,0,0.2)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <h2 className="glow-text" style={{ margin: 0, fontSize: '1.5rem', letterSpacing: '2px' }}>AI Dungeon Master</h2>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <button
                            onClick={() => { window.speechSynthesis.cancel(); setIsMuted(!isMuted); }}
                            className="icon-btn"
                            title={isMuted ? "Unmute Narrator" : "Mute Narrator"}
                            style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', opacity: isMuted ? 0.5 : 1 }}
                        >
                            {isMuted ? '🔇' : '🔊'}
                        </button>
                        <button onClick={() => navigate('/summary', { state: { history, story } })} style={{
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#fff',
                            padding: '5px 15px',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                            cursor: 'pointer'
                        }}>Exit</button>
                    </div>
                </div>

                {/* Narrative Scroll Area */}
                <div
                    ref={scrollRef}
                    style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '2rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.5rem',
                        scrollBehavior: 'smooth'
                    }}
                >
                    {history.map((item, idx) => (
                        <div key={idx} className="story-entry fade-in" style={{
                            alignSelf: item.type === 'user' ? 'flex-end' : 'flex-start',
                            maxWidth: '800px',
                            width: '90%',
                            marginLeft: item.type === 'user' ? 'auto' : '0',
                            marginRight: item.type === 'ai' ? 'auto' : '0',
                            padding: '1.5rem',
                            borderRadius: '16px',
                            background: item.type === 'user' ? 'linear-gradient(135deg, rgba(80, 20, 140, 0.4), rgba(40, 10, 70, 0.4))' : 'rgba(20, 20, 30, 0.6)',
                            border: item.type === 'user' ? '1px solid rgba(138, 43, 226, 0.4)' : '1px solid rgba(255, 255, 255, 0.05)',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                            backdropFilter: 'blur(10px)'
                        }}>
                            <div style={{
                                fontSize: '0.8rem',
                                color: item.type === 'user' ? 'var(--accent-color)' : '#888',
                                marginBottom: '8px',
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>
                                {item.type === 'user' ? story.character?.name || 'HERO' : 'DUNGEON MASTER'}
                            </div>
                            <div style={{ lineHeight: '1.7', fontSize: '1.05rem', color: '#e0e0e0' }}>{item.text}</div>
                        </div>
                    ))}
                    {actionLoading && (
                        <div style={{ textAlign: 'center', padding: '1rem', color: '#aaa', fontStyle: 'italic' }}>
                            <span className="sparkle" style={{ display: 'inline-block', marginRight: '10px' }}></span>
                            The fates are being written...
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div style={{
                    padding: '1.5rem 2rem',
                    background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '1rem'
                }}>
                    {/* Suggestions */}
                    <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', maxWidth: '100%', paddingBottom: '5px' }}>
                        {story.currentGameState.availableActions && story.currentGameState.availableActions.map((action, idx) => (
                            <button
                                key={idx}
                                onClick={() => { setInputAction(action); }}
                                style={{
                                    padding: '8px 16px',
                                    fontSize: '0.9rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '20px',
                                    color: '#ccc',
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-color)'; e.currentTarget.style.color = '#fff'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#ccc'; }}
                            >
                                {action}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleAction} style={{ width: '100%', maxWidth: '800px', position: 'relative' }}>
                        <div style={{
                            position: 'relative',
                            background: 'rgba(20, 10, 30, 0.8)',
                            borderRadius: '30px',
                            border: '1px solid rgba(138, 43, 226, 0.4)',
                            boxShadow: '0 0 15px rgba(138, 43, 226, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '5px'
                        }}>
                            <input
                                type="text"
                                value={inputAction}
                                onChange={(e) => setInputAction(e.target.value)}
                                placeholder="What is your next move?"
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    border: 'none',
                                    padding: '12px 20px',
                                    color: 'white',
                                    fontSize: '1.1rem',
                                    outline: 'none'
                                }}
                                disabled={actionLoading}
                            />
                            <button
                                type="button"
                                onClick={toggleListening}
                                title={isListening ? "Listening..." : "Voice Input"}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    fontSize: '1.2rem',
                                    color: isListening ? '#ff4d4d' : '#888',
                                    padding: '10px',
                                    cursor: 'pointer',
                                    marginRight: '5px',
                                    transition: 'transform 0.2s',
                                    transform: isListening ? 'scale(1.2)' : 'scale(1)'
                                }}
                            >
                                {isListening ? '🎙️' : '🎤'}
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading || !inputAction.trim()}
                                style={{
                                    padding: '10px 25px',
                                    borderRadius: '25px',
                                    background: 'linear-gradient(45deg, var(--accent-color), #6441a5)',
                                    border: 'none',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    boxShadow: '0 0 10px rgba(138, 43, 226, 0.4)'
                                }}
                            >
                                ACT
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Right Sidebar - HUD */}
            <HUD gamestate={story.currentGameState} character={story.character} theme={story.theme} />
        </div>
    );
};

export default GameInterface;
