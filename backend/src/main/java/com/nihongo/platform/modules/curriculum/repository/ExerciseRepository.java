package com.nihongo.platform.modules.curriculum.repository;

import com.nihongo.platform.modules.curriculum.entity.Exercise;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

    @EntityGraph(attributePaths = {"vocabulary"})
    List<Exercise> findByLessonIdOrderByExerciseOrderAsc(Long lessonId);
}
