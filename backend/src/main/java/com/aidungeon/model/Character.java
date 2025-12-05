package com.aidungeon.model;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class Character {
    private String name;
    private String characterClass; // e.g., Warrior, Mage
    private List<String> traits; // e.g., Strong, Smart
    private Map<String, Integer> stats; // e.g., Strength: 10, Intelligence: 12
    private int health;
    private int maxHealth;
}
