package com.aidungeon.controller;

import com.aidungeon.model.Character;
import com.aidungeon.model.Story;
import com.aidungeon.service.GameService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "http://localhost:5173") // Allow frontend
public class GameController {

    @Autowired
    private GameService gameService;

    @PostMapping("/start")
    public Story startGame(@RequestParam String userId, @RequestParam String theme,
            @RequestParam(defaultValue = "Medium") String duration, @RequestBody Character character) {
        return gameService.createGame(userId, theme, character, duration);
    }

    @PostMapping("/{storyId}/action")
    public Story playTurn(@PathVariable String storyId, @RequestBody String action) {
        // Simple body wrapper or just string
        // Assuming action is raw string or we parse a JSON wrapper.
        // For simplicity, let's assume it might come as a JSON object, but @RequestBody
        // String works if we send raw text or quoted.
        // Better to use a DTO but for quick proto String is ok if careful.
        // Actually, let's assume the frontend sends: { "action": "hit" } -> map?
        // Let's stick to simple string or DTO. I'll use a simple wrapper class if
        // needed, but String is easiest if content-type text/plain.
        // Or I can change client to send raw string.
        return gameService.processTurn(storyId, action);
    }

    // Better signature for action to avoid JSON issues
    @PostMapping("/{storyId}/turn")
    public Story nextTurn(@PathVariable String storyId, @RequestBody ActionRequest request) {
        return gameService.processTurn(storyId, request.getAction());
    }

    @GetMapping("/{storyId}")
    public Story getStory(@PathVariable String storyId) {
        return gameService.getStory(storyId).orElseThrow(() -> new RuntimeException("Story not found"));
    }

    @GetMapping("/user/{userId}")

    public List<Story> getUserStories(@PathVariable String userId) {
        return gameService.getUserStories(userId);
    }

    // Helper DTO
    public static class ActionRequest {
        private String action;

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }
    }
}
