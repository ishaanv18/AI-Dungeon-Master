package com.aidungeon.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Document(collection = "stories")
public class Story {
    @Id
    private String id;
    private String userId;
    private String theme; // e.g., Fantasy, Sci-Fi
    private String title;
    private int maxTurns;
    private Character character; // The character playing this story
    private GameState currentGameState; // The current state of the game
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime lastUpdated = LocalDateTime.now();
}
