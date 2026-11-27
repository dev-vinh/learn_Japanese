package com.nihongo.platform.modules.curriculum.repository;

import com.nihongo.platform.modules.curriculum.entity.JapaneseCharacter;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JapaneseCharacterRepository extends JpaRepository<JapaneseCharacter, Long> {
    List<JapaneseCharacter> findByScriptTypeOrderByDisplayOrderAsc(String scriptType);
}
