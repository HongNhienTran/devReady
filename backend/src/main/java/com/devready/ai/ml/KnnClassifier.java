package com.devready.ai.ml;

import com.devready.ai.nlp.CosineSimilarity;
import com.devready.ai.nlp.TfidfVectorizer;

import java.util.*;

/**
 * Thuật toán phân loại vị trí IT phù hợp nhất dựa trên KNN
 */
public class KnnClassifier {

    public static class ClassificationResult {
        private final String jobTitle;
        private final double similarityScore;

        public ClassificationResult(String jobTitle, double similarityScore) {
            this.jobTitle = jobTitle;
            this.similarityScore = similarityScore;
        }

        public String getJobTitle() {
            return jobTitle;
        }

        public double getSimilarityScore() {
            return similarityScore;
        }
    }

    public static List<ClassificationResult> classify(List<String> cvTokens) {
        List<ClassificationResult> results = new ArrayList<>();

        if (cvTokens == null || cvTokens.isEmpty()) {
            return results;
        }

        List<TrainingData.Sample> samples = TrainingData.getSamples();

        for (TrainingData.Sample sample : samples) {
            List<String> sampleKeywords = sample.getKeywords();

            Map<String, double[]> vectors = TfidfVectorizer.vectorize(cvTokens, sampleKeywords);
            double[] cvVector = vectors.get("CV");
            double[] sampleVector = vectors.get("JD");

            double similarity = CosineSimilarity.calculate(cvVector, sampleVector);
            results.add(new ClassificationResult(sample.getLabel(), similarity));
        }

        results.sort((r1, r2) -> Double.compare(r2.getSimilarityScore(), r1.getSimilarityScore()));
        return results;
    }
}
