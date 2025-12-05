package com.aidungeon.repository;

import com.aidungeon.model.Story;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface StoryRepository extends MongoRepository<Story, String> {
    List<Story> findByUserId(String userId);
}
