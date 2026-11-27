package com.nihongo.platform.modules.curriculum.controller;

import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.curriculum.repository.JapaneseCharacterRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/characters")
@RequiredArgsConstructor
public class CharacterController {

    private final JapaneseCharacterRepository characterRepository;

    public record CharacterDto(
            Long id,
            String scriptType,
            String charGroup,
            String rowName,
            int colIndex,
            String symbol,
            String romaji,
            String onyomi,
            String kunyomi,
            String meaningVi,
            Integer strokes,
            int displayOrder) {}

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<CharacterDto>> listCharacters(
            @RequestParam(defaultValue = "HIRAGANA") String script) {
        List<CharacterDto> items = characterRepository
                .findByScriptTypeOrderByDisplayOrderAsc(script.toUpperCase())
                .stream()
                .map(c -> new CharacterDto(
                        c.getId(),
                        c.getScriptType(),
                        c.getCharGroup(),
                        c.getRowName(),
                        c.getColIndex(),
                        c.getSymbol(),
                        c.getRomaji(),
                        c.getOnyomi(),
                        c.getKunyomi(),
                        c.getMeaningVi(),
                        c.getStrokes(),
                        c.getDisplayOrder()))
                .toList();
        return ApiResponse.ok(items);
    }
}
