package com.devready.interview.service;

public interface TextToSpeechService {

    /**
     * Tổng hợp văn bản thành âm thanh MP3 truyền trực tiếp qua luồng (In-memory, 0 disk storage).
     *
     * @param text  Văn bản câu hỏi cần đọc
     * @param voice Tên giọng đọc (tùy chọn, mặc định HoaiMyNeural)
     * @param rate  Tốc độ đọc (tùy chọn)
     * @param pitch Cao độ (tùy chọn)
     * @return Mảng byte chứa dữ liệu âm thanh MP3
     */
    byte[] synthesizeSpeech(String text, String voice, String rate, String pitch);
}
