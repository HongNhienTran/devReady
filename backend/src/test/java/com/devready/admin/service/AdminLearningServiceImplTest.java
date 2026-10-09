package com.devready.admin.service;

import com.devready.admin.dto.response.FlashcardImportResponse;
import com.devready.admin.service.impl.AdminLearningServiceImpl;
import com.devready.common.exception.FlashcardImportValidationException;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminLearningServiceImplTest {

    @Mock
    private FlashcardRepository flashcardRepository;
    @Mock
    private FlashcardAttemptRepository flashcardAttemptRepository;
    @Mock
    private FlashcardSetRepository flashcardSetRepository;
    @Mock
    private InterviewQuestionBankRepository interviewQuestionBankRepository;
    @InjectMocks
    private AdminLearningServiceImpl service;

    @Test
    void importsMultipleSetsAndGeneratesOrderFromExcel() throws Exception {
        when(flashcardSetRepository.existsByTitleIgnoreCaseAndTopicIgnoreCaseAndTargetPositionIgnoreCase(any(), any(), any())).thenReturn(false);
        when(flashcardSetRepository.save(any(FlashcardSet.class))).thenAnswer(invocation -> {
            FlashcardSet set = invocation.getArgument(0);
            set.setId((long) (set.getTitle().equals("Java Core") ? 1 : 2));
            return set;
        });

        FlashcardImportResponse result = service.importFlashcards(workbook(
                new String[]{"Java Core", "Java", "Backend", "JVM", "Java Virtual Machine"},
                new String[]{"Java Core", "Java", "Backend", "JDK", "Java Development Kit"},
                new String[]{"Spring Boot", "Spring", "Backend", "Bean", "Managed object"}
        ));

        assertEquals(2, result.getSetsCreated());
        assertEquals(3, result.getFlashcardsCreated());
        ArgumentCaptor<List<Flashcard>> captor = ArgumentCaptor.forClass(List.class);
        verify(flashcardRepository, times(2)).saveAll(captor.capture());
        assertEquals(List.of(1, 2), captor.getAllValues().get(0).stream().map(Flashcard::getSortOrder).toList());
        assertEquals(List.of(1), captor.getAllValues().get(1).stream().map(Flashcard::getSortOrder).toList());
    }

    @Test
    void rejectsDuplicateTermBeforePersisting() throws Exception {
        FlashcardImportValidationException exception = assertThrows(FlashcardImportValidationException.class,
                () -> service.importFlashcards(workbook(
                        new String[]{"Java Core", "Java", "Backend", "JVM", "First"},
                        new String[]{"Java Core", "Java", "Backend", "jvm", "Second"}
                )));

        assertEquals("Thuật ngữ", exception.getErrors().get(0).getColumn());
        verify(flashcardSetRepository, never()).save(any(FlashcardSet.class));
        verify(flashcardRepository, never()).saveAll(any());
    }

    private MockMultipartFile workbook(String[]... data) throws Exception {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            var sheet = workbook.createSheet("Flashcards");
            String[] headers = {"Tên bộ flashcard", "Chủ đề", "Vị trí mục tiêu", "Thuật ngữ", "Định nghĩa"};
            var header = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) header.createCell(i).setCellValue(headers[i]);
            for (int rowIndex = 0; rowIndex < data.length; rowIndex++) {
                var row = sheet.createRow(rowIndex + 1);
                for (int cellIndex = 0; cellIndex < data[rowIndex].length; cellIndex++) row.createCell(cellIndex).setCellValue(data[rowIndex][cellIndex]);
            }
            workbook.write(output);
            return new MockMultipartFile("file", "flashcards.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", output.toByteArray());
        }
    }
}