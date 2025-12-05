# AI Dungeon Master - Internal Architecture & Mechanisms

This document provides a deep dive into the system architecture, data flow, and core mechanisms of the **AI Dungeon Master** project. It is intended for developers who want to understand "how it works" under the hood.

---

## 1. High-Level Architecture

The system follows a typical **Client-Server** architecture with an **AI Agent** as the core logic processor.

```mermaid
graph TD
    User[User / Browser] <-->|HTTPS / REST| Frontend[React Single Page App]
    Frontend <-->|REST API| Backend[Spring Boot Server]
    Backend <-->|Prompt / JSON| AI[Google Gemini API]
    Backend <-->|Read / Write| DB[(MongoDB)]

    subgraph "Frontend Layer"
        Router[React Router]
        Voice[Web Speech API]
        UI[Game Interface]
    end

    subgraph "Backend Layer"
        Controller[GameController]
        Service[GameService]
        Model[Data Models]
        AIService[AiService]
    end
```

---

## 2. Core Mechanisms

### 2.1 The AI Loop (The "Brain")
The heart of the application is the **GameService**, which acts as the bridge between the user rules and the AI's creativity.

**Step-by-Step Flow:**
1.  **Context Construction**: When a turn is processed, the system builds a prompt that includes:
    *   **Theme & Role**: "You are a Dungeon Master for a Fantasy RPG..."
    *   **Current Narrative**: The previous paragraph of the story.
    *   **User Action**: What the player just typed/said (e.g., "I attack the dragon").
    *   **Current State**: HP, Inventory, Level, MaxTurns.
2.  **Constraint Injection**: The prompt strictly instructs the AI to return **JSON**.
    *   *Why?* JSON allows us to programmatically update UI elements (HP bars, inventory grids) rather than just showing text.
3.  **Generation**: Google Gemini generates the response.
4.  **Parsing & Recovery**:
    *   The backend tries to parse the JSON.
    *   *Fallback Mechanism*: If the AI forgets to use JSON (hallucination), the raw text is treated as the narrative, and state remains unchanged.

### 2.2 Dynamic State Management
Unlike a standard chatbot, this game has "memory" and "rules".

*   **Turn Tracking**: Every action increments `turnNumber`.
*   **Duration Control**:
    *   The `Story` model knows the `maxTurns` (e.g., 20).
    *   When `turnNumber >= maxTurns`, the prompt changes: "This is the FINAL TURN. Wrap up the story."
*   **RPG Stats**:
    *   The `GameState` object holds `hp`, `xp`, `inventory`.
    *   The AI is explicitly told: "If the player finds a sword, add 'Sword' to the inventory array in the JSON response."

### 2.3 Voice Interaction Pipeline
The "Jarvis-like" feel comes from two native browser APIs working in tandem with the React state.

1.  **Input (STT)**: `window.SpeechRecognition` listens to the microphone.
    *   *Mechanism*: It converts audio -> text string -> sets `inputAction` state -> auto-submits.
2.  **Output (TTS)**: `window.speechSynthesis` reads the story.
    *   *Trigger*: A `useEffect` hook watches the `history` array. When a new AI message arrives, it calls the `speakText()` function.
    *   *Cleanup*: To prevent "ghost voices," a cleanup function `cancel()` is called when the component unmounts.

---

## 3. Data Flow Diagrams

### 3.1 Game Start Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant A as Gemini AI
    participant D as MongoDB

    U->>F: Selects Class, Theme, Length
    F->>B: POST /api/game/start {data}
    B->>A: Generate Intro Prompt (JSON)
    A-->>B: { "narrative": "You wake up...", "hp": 100 }
    B->>D: Save New Story
    D-->>B: Story ID
    B-->>F: Story Object
    F->>U: Render Game Interface
```

### 3.2 Turn Processing Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant A as Gemini AI

    U->>F: "Attack the Troll"
    F->>B: POST /api/game/{id}/turn {action: "Attack"}
    B->>B: Check Logic (MaxTurns?)
    B->>A: Prompt: "Action: Attack, Current HP: 80..."
    A-->>B: JSON: { "narrative": "You hit! Troll dies.", "xp": 50 }
    B->>B: Update GameState object
    B-->>F: Updated Story
    F->>U: Update Text, HP Bar, XP Bar
    F->>U: Speak Narrative (TTS)
```

---

## 4. Key Component Explanations

### Backend Models

*   **`Story.java`**: The root aggregate. Contains the metadata and the *Current* state. It is the unit of persistence.
*   **`GameState.java`**: A mutable snapshot. Fields like `inventory` are `List<String>`, allowing the AI to easily add/remove items by manipulating the array in the prompt response.

### Frontend Pages

*   **`GameInterface.jsx`**:
    *   **Polling vs Push**: Currently uses **Request/Response**. The UI waits for the `POST` to return before updating.
    *   **Optimistic UI**: We show the user's message immediately (`setHistory`) while the "Thinking..." spinner runs, masking the API latency.

### Styling (Magic.css)
*   **Glassmorphism**: Uses `backdrop-filter: blur()` and semi-transparent RGBA colors.
*   **Animations**: Keyframe animations (`@keyframes`) handle the floating particles, glowing text, and slide-in effects. These run on the GPU (compositor thread) for smooth performance.

---

## 5. Potential Extensions

*   **Combat System**: Currently, combat is "narrative-based" (the AI decides). A true mechanism would involve dice rolls on the backend that are injected into the prompt ("User rolled a 15, DC is 12. Describe a success.").
*   **Memory Vector DB**: for extremely long campaigns, we would need to store past summaries in a Vector DB (like Pinecone) and retrieve relevant history to inject into the context window.
