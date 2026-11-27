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
@Table(name = "vocabularies")
@Getter
@Setter
@NoArgsConstructor
public class Vocabulary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "anki_guid", nullable = false, unique = true, length = 64)
    private String ankiGuid;

    @Column(name = "source_deck", nullable = false, length = 100)
    private String sourceDeck;

    @Column(name = "jlpt_level", nullable = false, columnDefinition = "ENUM('N5','N4','N3','N2','N1')")
    private String jlptLevel;

    @Column(nullable = false, length = 100)
    private String word;

    @Column(nullable = false, length = 150)
    private String reading;

    @Column(name = "furigana_markup", length = 255)
    private String furiganaMarkup;

    @Column(length = 150)
    private String romaji;

    @Column(name = "meaning_en", columnDefinition = "TEXT")
    private String meaningEn;

    @Column(name = "meaning_vi", columnDefinition = "TEXT")
    private String meaningVi;

    @Column(name = "part_of_speech", length = 50)
    private String partOfSpeech;

    @Column(name = "audio_url", length = 500)
    private String audioUrl;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "example_sentence_jp", columnDefinition = "TEXT")
    private String exampleSentenceJp;

    @Column(name = "example_sentence_vi", columnDefinition = "TEXT")
    private String exampleSentenceVi;

    @Column(name = "example_audio_url", length = 500)
    private String exampleAudioUrl;

    @Column(columnDefinition = "JSON")
    private String tags;

    @Column(name = "is_verified", nullable = false)
    private boolean verified;
}
