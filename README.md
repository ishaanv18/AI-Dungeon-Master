# AI Dungeon Master

**AI Dungeon Master** is an immersive, AI-driven text role-playing game (RPG) where you are the hero of your own evolving story. Powered by **Google Gemini AI**, the Dungeon Master (DM) dynamically generates narratives, adapt to your choices, and manages your character's stats, inventory, and health in real-time.

---

## 🚀 Features

### 🌟 Core Gameplay
*   **Dynamic Storytelling**: No pre-written scripts. Every adventure is unique, generated on the fly by the AI based on your actions and the chosen theme.
*   **Infinite Freedom**: You aren't limited to multiple-choice options. Type (or say) *anything* you want to do, and the AI will determine the outcome.
*   **Smart Suggestions**: The AI provides context-aware suggestions (e.g., "Attack the goblin", "Search the chest") to help guide you if you're stuck.

### 🧙‍♂️ Character & World
*   **Custom Character Creation**: Design your hero by choosing a **Name**, **Class** (Warrior, Mage, Rogue, etc.), **Theme** (Fantasy, Sci-Fi, Cyberpunk, etc.), and **Traits**.
*   **RPG Mechanics**: The backend tracks your **Health (HP)**, **Experience (XP)**, **Level**, and **Inventory**. Combat and events affect these stats dynamically.
*   **Game Duration**: Choose your adventure length—**Short** (Quick Quest), **Medium**, or **Epic** (Grand Campaign). The AI manages the pacing to ensure a satisfying conclusion.

### 🔮 Immersive Experience
*   **Voice Interaction**:
    *   **Narrator**: The game speaks the story to you using Text-to-Speech (TTS).
    *   **Voice Input**: Speak your actions instead of typing using the microphone.
*   **Magical UI**: A dark, glassmorphic interface with floating particles, glowing effects, and smooth animations.
*   **Heads-Up Display (HUD)**: A dedicated sidebar shows your live stats and inventory grid.
*   **Story Summary**: At the end of your journey, view a formatted log of your entire legend.

---

## 🛠️ Technology Stack

### Frontend
*   **React**: UI Library for building the interactive web interface.
*   **Vite**: Build tool for fast development and optimized production builds.
*   **React Router**: Handles navigation between Home, Character Creation, Game, and Summary pages.
*   **Web Speech API**: Native browser API used for Text-to-Speech and Speech-to-Text.
*   **CSS3**: Custom "Magical" styling with animations, gradients, and flexbox/grid layouts (`magic.css`).

### Backend
*   **Java Spring Boot**: Robust REST API framework handling game logic and state management.
*   **MongoDB**: NoSQL database for persisting User profiles and Story sessions (including full history and state).
*   **Lombok**: Reduces boilerplate code for Java models.
*   **Google Gemini API**: The "Brain" of the Dungeon Master, processing prompts and generating story JSON.
*   **Jackson**: JSON processor for parsing structured AI responses.

---

## 📂 Project Structure & Functions

### Frontend (`/frontend`)

#### `src/App.jsx`
*   **Role**: Main entry point and Router configuration.
*   **Function**: Sets up routes for `/`, `/create`, `/game/:id`, and `/summary`. Manages the global background particle effects.

#### `src/pages/Home.jsx`
*   **Role**: Landing Page.
*   **Function**: Displays the animated game logo and a "Start Game" button to enter the portal.

#### `src/pages/CharacterCreation.jsx`
*   **Role**: Setup Screen.
*   **Function**:
    *   Form for selecting Name, Class, Theme, Traits, and Duration.
    *   Sends a `POST` request to `/api/game/start` to initialize the adventure.
    *   Validates input and redirects to the Game Interface.

#### `src/pages/GameInterface.jsx`
*   **Role**: The Core Game Loop.
*   **Functions**:
    *   **`fetchStory`**: Loads the initial game state.
    *   **`handleAction`**: Sends user input (text or voice) to the backend API (`/api/game/{id}/turn`) and updates the UI with the AI's response.
    *   **`toggleListening`**: Manages microphone input for voice commands.
    *   **`speakText`**: Handles the Narrator voice output (auto-plays on new AI text).
    *   **`HUD` Component**: Visualizes HP bars, XP progress, and Inventory items.
    *   **Exit Logic**: Navigates to the Summary page, passing the full session history.

#### `src/pages/StorySummary.jsx`
*   **Role**: Post-Game Screen.
*   **Function**: Renders the complete chat history of the session in a readable, "storybook" format.

### Backend (`/backend`)

#### `com.aidungeon.controller.GameController`
*   **Role**: REST API Endpoints.
*   **Functions**:
    *   `POST /api/game/start`: Receives character data and starts a new story.
    *   `GET /api/game/{id}`: Retrieves current story state.
    *   `POST /api/game/{id}/turn`: Processes a user action and returns the updated state.

#### `com.aidungeon.service.GameService`
*   **Role**: Core Business Logic.
*   **Functions**:
    *   **`createGame`**: Constructs the initial system prompt for Gemini based on user choices (Theme, Class, Duration) and saves the initial `Story` object.
    *   **`processTurn`**:
        1.  Retrieves the story and current `GameState` from MongoDB.
        2.  Checks `turnNumber` against `maxTurns` to decide if the story should end.
        3.  Constructs a prompt including the **Current Narrative**, **User Action**, and **Stats**.
        4.  Calls `AiService` to get a response.
        5.  **JSON Parsing**: Tries to parse the AI's response into structured data (Narrative, HP, Inventory, etc.). Handles parsing errors gracefully.
        6.  Updates and saves the `Story` to the database.

#### `com.aidungeon.service.AiService`
*   **Role**: AI Integration.
*   **Function**: Sends plain text prompts to the Google Gemini API and returns the generated string.

#### `com.aidungeon.model`
*   **`Story`**: Top-level document containing metadata (ID, User, Theme, MaxTurns) and the `currentGameState`.
*   **`GameState`**: The mutable state of the adventure (Narrative, HP, MaxHP, XP, Level, Inventory List, Available Actions).
*   **`Character`**: Immutable player profile (Name, Class, Traits).

---

## 🚀 How to Run

### Prerequisites
*   Node.js & npm
*   Java JDK 17+
*   Maven
*   MongoDB (Running locally or styled connection string)

### 1. Start the Backend
```bash
cd backend
mvn spring-boot:run
```
*Server runs on `http://localhost:8080`*

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
*Client runs on `http://localhost:5173`*

### 3. Play!
Open your browser to the frontend URL and begin your journey.

---

*Verified and Documented on 2025-12-05.*
