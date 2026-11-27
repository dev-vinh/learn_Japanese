package com.nihongo.platform.modules.curriculum.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "characters")
@Getter
@Setter
@NoArgsConstructor
public class JapaneseCharacter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "script_type", nullable = false, columnDefinition = "ENUM('HIRAGANA','KATAKANA','KANJI')")
    private String scriptType;

    @Column(name = "char_group", nullable = false, columnDefinition = "ENUM('SEION','DAKUTEN','HANDAKUTEN','YOON','KANJI_N5','KANJI_N4')")
    private String charGroup;

    @Column(name = "row_name", nullable = false, length = 20)
    private String rowName;

    @Column(name = "col_index", nullable = false)
    private int colIndex;

    @Column(nullable = false, length = 10)
    private String symbol;

    @Column(nullable = false, length = 20)
    private String romaji;

    @Column(length = 100)
    private String onyomi;

    @Column(length = 100)
    private String kunyomi;

    @Column(name = "meaning_vi", length = 200)
    private String meaningVi;

    private Integer strokes;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;
}
