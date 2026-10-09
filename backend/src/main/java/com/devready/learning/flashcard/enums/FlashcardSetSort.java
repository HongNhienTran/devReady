package com.devready.learning.flashcard.enums;

import org.springframework.data.domain.Sort;

public enum FlashcardSetSort {
    NEWEST("id", Sort.Direction.DESC),
    OLDEST("id", Sort.Direction.ASC),
    MOST_CARDS("total", Sort.Direction.DESC),
    LEAST_CARDS("total", Sort.Direction.ASC),
    NAME_ASC("title", Sort.Direction.ASC),
    NAME_DESC("title", Sort.Direction.DESC);

    private final String field;
    private final Sort.Direction direction;

    FlashcardSetSort(String field, Sort.Direction direction) {
        this.field = field;
        this.direction = direction;
    }

    public String getField() {
        return field;
    }

    public Sort.Direction getDirection() {
        return direction;
    }

    public static FlashcardSetSort fromString(String value) {
        try {
            return FlashcardSetSort.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            return NEWEST; // Default sort
        }
    }

    public Sort toSpringSort() {
        return Sort.by(new Sort.Order(direction, field));
    }
}
