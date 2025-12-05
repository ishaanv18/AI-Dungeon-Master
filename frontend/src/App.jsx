import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CharacterCreation from './pages/CharacterCreation';
import GameInterface from './pages/GameInterface';
import StorySummary from './pages/StorySummary';
import './magic.css'; // Import magic styles

function App() {
  return (
    <Router>
      <div className="app-container">
        <div className="magic-particles">
          {[...Array(50)].map((_, i) => (
            <div key={i} className="particle"></div>
          ))}
        </div>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CharacterCreation />} />
          <Route path="/game/:storyId" element={<GameInterface />} />
          <Route path="/summary" element={<StorySummary />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
