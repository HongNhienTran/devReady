package com.devready.ai.nlp;

import java.util.*;

/**
 * Thuật toán TF-IDF Vectorizer
 */
public class TfidfVectorizer {

    public static Map<String, double[]> vectorize(List<String> cvTokens, List<String> jdTokens) {
        Set<String> vocabulary = new HashSet<>();
        vocabulary.addAll(cvTokens);
        vocabulary.addAll(jdTokens);
        
        List<String> vocabList = new ArrayList<>(vocabulary);
        int vocabSize = vocabList.size();

        List<List<String>> documents = Arrays.asList(cvTokens, jdTokens);
        int numDocs = documents.size();

        Map<String, Double> idfMap = new HashMap<>();
        for (String term : vocabList) {
            int docsWithTerm = 0;
            for (List<String> doc : documents) {
                if (doc.contains(term)) {
                    docsWithTerm++;
                }
            }
            double idf = Math.log(1.0 + (double) numDocs / (1.0 + docsWithTerm));
            idfMap.put(term, idf);
        }

        double[] cvVector = new double[vocabSize];
        double[] jdVector = new double[vocabSize];

        for (int i = 0; i < vocabSize; i++) {
            String term = vocabList.get(i);
            double idf = idfMap.get(term);

            double tfCv = calculateTf(term, cvTokens);
            cvVector[i] = tfCv * idf;

            double tfJd = calculateTf(term, jdTokens);
            jdVector[i] = tfJd * idf;
        }

        Map<String, double[]> result = new HashMap<>();
        result.put("CV", cvVector);
        result.put("JD", jdVector);
        return result;
    }

    private static double calculateTf(String term, List<String> doc) {
        if (doc.isEmpty()) {
            return 0.0;
        }
        int count = 0;
        for (String word : doc) {
            if (word.equals(term)) {
                count++;
            }
        }
        return (double) count / doc.size();
    }
}
