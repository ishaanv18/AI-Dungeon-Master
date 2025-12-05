# How AI Dungeon Master Works

This guide explains the "magic" behind the AI Dungeon Master in simple terms.

## 1. The Core Engine (The Loop)

Every time you take an action, the game follows this cycle:

1.  **You Act**: You type or say something (e.g., *"I cast a fireball"*).
2.  **The Package**: The website sends your text to our server.
3.  **The Secret Instruction**: The server doesn't just send your text to the AI. It wraps it in a massive hidden instruction manual (called a **System Prompt**). It looks something like this:
    > "You are a Dungeon Master. The player is a Level 5 Mage. They just said 'I cast fireball.' Update the story, calculate the damage, and send me back the new HP and XP numbers in JSON code."
4.  **The Calculation**: Google's Gemini AI reads this, rolls the dice (mathematically), and decides what happens.
5.  **The Response**: The AI replies with **code**, not just text:
    ```json
    {
      "narrative": "The fireball explodes! The goblin is defeated.",
      "hp": 50,
      "xp": 1050,
      "inventory": ["Goblin Ear"]
    }
    ```
6.  **The Update**: The server reads this code, updates your save file, and tells the website to change your health bar and inventory screen.

## 2. The Components

*   **The Face (Frontend)**: This is the website you see. It handles the animations, listens to your voice, and speaks the story back to you. It doesn't know the rules; it just shows what the server tells it.
*   **The Brain (Backend)**: This is the server. It remembers your stats (HP, XP) and your story history. It is the only part allowed to talk to the AI.
*   **The Memory (Database)**: This is the save file. It keeps your story safe so you can come back later.

## 3. Special Mechanisms

### 🧠 JSON Injection (The Trick)
The biggest trick is forcing the AI to speak in **JSON** (computer code). This allows us to have real video game features—like Health Bars, XP tracking, and Inventory grids—powered entirely by a text generator.

### ⏳ Time Control
The server counts every turn you take.
*   If you chose **"Short Game"**, the server watches the turn count.
*   When you get close to the end (e.g., Turn 9 of 10), the server secretly changes the AI's instructions to: *"This is the final turn. Wrap up the story now!"*
*   This ensures every adventure has a satisfying ending instead of going on forever.

### 🗣️ Voice Interaction
*   **Listening**: The browser converts your voice to text and sends it just like you typed it.
*   **Speaking**: When the new story text arrives, the browser reads it out loud using a synthesized voice.
