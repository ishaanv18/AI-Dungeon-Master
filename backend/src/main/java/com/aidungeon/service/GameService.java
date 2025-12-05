package com.aidungeon.service;

import com.aidungeon.model.*;
import com.aidungeon.model.Character;
import com.aidungeon.repository.StoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.Optional;

@Service
public class GameService {

    @Autowired
    private StoryRepository storyRepository;

    @Autowired
    private AiService aiService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public Story createGame(String userId, String theme, Character character, String duration) {
        int maxTurns = 20;
        if ("Short".equalsIgnoreCase(duration))
            maxTurns = 10;
        else if ("Epic".equalsIgnoreCase(duration))
            maxTurns = 50;

        String prompt = String.format(
                "You are a Dungeon Master for a %s role-playing game. The player is a %s named %s with traits: %s. " +
                        "Start the adventure with an introduction and a setting description. The adventure should last approximately %d turns. "
                        +
                        "Return the response strictly as valid JSON with the following fields: " +
                        "{ \"narrative\": \"The story text...\", \"hp\": 100, \"maxHp\": 100, \"xp\": 0, \"level\": 1, \"inventory\": [], \"availableActions\": [\"Action 1\", \"Action 2\"] } "
                        +
                        "For 'availableActions', provide 3-4 short, context-specific actions (2-5 words each) relevant to the current situation. "
                        +
                        "Do not include markdown formatting like ```json.",
                theme, character.getCharacterClass(), character.getName(), character.getTraits(), maxTurns);

        String jsonResponse = aiService.generateStory(prompt);

        GameState initialState = new GameState();
        try {
            if (jsonResponse.startsWith("```json"))
                jsonResponse = jsonResponse.substring(7);
            if (jsonResponse.startsWith("```"))
                jsonResponse = jsonResponse.substring(3);
            if (jsonResponse.endsWith("```"))
                jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);

            Map<String, Object> parsed = objectMapper.readValue(jsonResponse, Map.class);
            initialState.setNarrative((String) parsed.getOrDefault("narrative", jsonResponse));
            initialState.setHp((Integer) parsed.getOrDefault("hp", 100));
            initialState.setMaxHp((Integer) parsed.getOrDefault("maxHp", 100));
            initialState.setXp((Integer) parsed.getOrDefault("xp", 0));
            initialState.setLevel((Integer) parsed.getOrDefault("level", 1));
            initialState.setInventory((List<String>) parsed.getOrDefault("inventory", new ArrayList<>()));
            initialState.setAvailableActions(
                    (List<String>) parsed.getOrDefault("availableActions", List.of("Look around", "Check inventory")));

        } catch (Exception e) {
            System.err.println("Failed to parse JSON: " + jsonResponse);
            initialState.setNarrative(jsonResponse);
            initialState.setHp(100);
            initialState.setMaxHp(100);
            initialState.setAvailableActions(List.of("Look around", "Check inventory"));
        }

        initialState.setTurnNumber(1);

        Story story = new Story();
        story.setUserId(userId);
        story.setTheme(theme);
        story.setCharacter(character);
        story.setCurrentGameState(initialState);
        story.setTitle("Adventure of " + character.getName());
        story.setMaxTurns(maxTurns);

        return storyRepository.save(story);
    }

    public Story processTurn(String storyId, String action) {
        Optional<Story> storyOpt = storyRepository.findById(storyId);
        if (storyOpt.isEmpty()) {
            throw new RuntimeException("Story not found");
        }
        Story story = storyOpt.get();
        GameState currentState = story.getCurrentGameState();

        boolean isEnding = currentState.getTurnNumber() >= story.getMaxTurns();

        String prompt;
        if (isEnding) {
            prompt = String.format(
                    "Current Story: %s. \nPlayer Action: %s. \nStats: HP=%d. \n" +
                            "This is the FINAL TURN of the adventure. Wrap up the story with a satisfying conclusion based on the player's action. "
                            +
                            "Return strictly valid JSON: { \"narrative\": \"The ending...\", \"hp\": %d, \"maxHp\": %d, \"xp\": %d, \"level\": %d, \"inventory\": %s, \"availableActions\": [] } "
                            +
                            "Available actions MUST be empty to signify the end. Do not use markdown blocks.",
                    currentState.getNarrative(), action, currentState.getHp(), currentState.getHp(),
                    currentState.getMaxHp(), currentState.getXp(), currentState.getLevel(),
                    currentState.getInventory());
        } else {
            prompt = String.format(
                    "Current Story: %s. \nPlayer Action: %s. \nCurrent Stats: HP=%d/%d, XP=%d, Inv=%s. \n" +
                            "Continue the adventure. If the player wrote a custom action, prioritize responding to THAT. "
                            +
                            "Return strictly valid JSON: " +
                            "{ \"narrative\": \"Story continuation...\", \"hp\": <new_hp>, \"maxHp\": <max_hp>, \"xp\": <new_xp>, \"level\": <level>, \"inventory\": [\"item1\"], \"availableActions\": [\"opt1\", \"opt2\"] } "
                            +
                            "For 'availableActions', provide 3-4 short, context-specific actions (2-5 words each). " +
                            "Do not use markdown blocks.",
                    currentState.getNarrative(), action, currentState.getHp(), currentState.getMaxHp(),
                    currentState.getXp(), currentState.getInventory());
        }

        String jsonResponse = aiService.generateStory(prompt);

        GameState newState = new GameState();
        try {
            if (jsonResponse.startsWith("```json"))
                jsonResponse = jsonResponse.substring(7);
            if (jsonResponse.startsWith("```"))
                jsonResponse = jsonResponse.substring(3);
            if (jsonResponse.endsWith("```"))
                jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);

            Map<String, Object> parsed = objectMapper.readValue(jsonResponse, Map.class);
            newState.setNarrative((String) parsed.getOrDefault("narrative", jsonResponse));
            newState.setHp((Integer) parsed.getOrDefault("hp", currentState.getHp()));
            newState.setMaxHp((Integer) parsed.getOrDefault("maxHp", currentState.getMaxHp()));
            newState.setXp((Integer) parsed.getOrDefault("xp", currentState.getXp()));
            newState.setLevel((Integer) parsed.getOrDefault("level", currentState.getLevel()));
            newState.setInventory((List<String>) parsed.getOrDefault("inventory", currentState.getInventory()));
            newState.setAvailableActions((List<String>) parsed.getOrDefault("availableActions", List.of()));

        } catch (Exception e) {
            System.err.println("Failed to parse JSON update: " + jsonResponse);
            newState.setNarrative(jsonResponse);
            newState.setAvailableActions(List.of("Continue"));
        }

        newState.setLastUserAction(action);
        newState.setTurnNumber(currentState.getTurnNumber() + 1);

        story.setCurrentGameState(newState);
        story.setLastUpdated(LocalDateTime.now());

        return storyRepository.save(story);
    }

    public List<Story> getUserStories(String userId) {
        return storyRepository.findByUserId(userId);
    }

    public Optional<Story> getStory(String storyId) {
        return storyRepository.findById(storyId);
    }
}
