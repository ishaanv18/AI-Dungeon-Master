package com.aidungeon.model;

import lombok.Data;
import java.util.List;
import java.util.ArrayList;

@Data
public class GameState {
    private String sectionId;
    private String narrative;
    private String imageUrl;
    private List<String> availableActions;
    private String lastUserAction;
    private int turnNumber;

    // RPG Stats
    private int hp;
    private int maxHp;
    private int xp;
    private int level;
    private List<String> inventory = new ArrayList<>();
    private List<String> statusEffects = new ArrayList<>();

    // Combat
    private boolean isCombat;
    private int enemyHealth;
}
