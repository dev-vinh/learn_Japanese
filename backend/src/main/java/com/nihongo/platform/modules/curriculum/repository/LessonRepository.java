package com.nihongo.platform.modules.curriculum.repository;

import com.nihongo.platform.modules.curriculum.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonRepository extends JpaRepository<Lesson, Long> {}
