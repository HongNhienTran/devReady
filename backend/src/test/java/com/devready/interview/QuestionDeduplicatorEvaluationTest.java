package com.devready.interview;

import com.devready.interview.service.QuestionDeduplicator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/**
 * Chạy thủ công: mvn test -Dtest=QuestionDeduplicatorEvaluationTest -Ddedup.variant=c
 * Ghi dự đoán của isDuplicate cho từng cặp trong reports/dedup-eval/pairs.tsv.
 */
@EnabledIfSystemProperty(named = "dedup.variant", matches = "[abc]")
class QuestionDeduplicatorEvaluationTest {

    @Test
    void predictAllPairs() throws Exception {
        Path dir = Path.of("..", "reports", "dedup-eval");
        QuestionDeduplicator deduplicator = new QuestionDeduplicator();
        List<String> out = new ArrayList<>();
        out.add("id\tpredicted");
        for (String line : Files.readAllLines(dir.resolve("pairs.tsv"), StandardCharsets.UTF_8)) {
            String[] p = line.split("\t");
            out.add(p[0] + "\t" + (deduplicator.isDuplicate(p[1], List.of(p[2])) ? 1 : 0));
        }
        Files.write(dir.resolve("pred_" + System.getProperty("dedup.variant") + ".tsv"), out, StandardCharsets.UTF_8);
    }
}
