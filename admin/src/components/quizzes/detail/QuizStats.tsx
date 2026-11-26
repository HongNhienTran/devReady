
// Kiểu dữ liệu của một bộ quiz
interface QuizSet {
    topic?: string | null;
}

// Kiểu dữ liệu của một câu hỏi
interface QuizQuestion {
    id?: number | string;
}

// Props truyền vào component QuizStats
interface QuizStatsProps {
    sets?: QuizSet[];
    allQuestions?: QuizQuestion[];
    isLoading?: boolean;
}
export default function QuizStats({
    sets = [],
    allQuestions = [],
    isLoading = false,
}: QuizStatsProps) {
    // Tổng số bộ quiz
    const totalQuizSets = sets.length;

    // Tổng số chủ đề khác nhau
    // Chủ đề được lấy từ thuộc tính topic của bộ đề
    const totalTopics = new Set(
        sets.map((set) => (set.topic?.trim() || "Chung").toLowerCase())
    ).size;

    // Tổng số câu hỏi
    const totalQuestions = allQuestions.length;

    const stats = [

        {
            title: "Bộ quiz",
            value: totalTopics,
        }, {
            title: "Chủ đề ",
            value: totalQuizSets,
        },
        {
            title: "Câu hỏi",
            value: totalQuestions,
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {stats.map((stat) => {

                return (
                    <div
                        key={stat.title}
                        className="
                        rounded-2xl p-5
                        flex items-center justify-between
                        bg-gradient-to-r from-blue-300 to-white
                        shadow-sm
                    "
                    >

                        <div>
                            <p className="text-sm font-medium ">
                                {stat.title}
                            </p>

                            <p className="text-xl font-bold  leading-7">
                                {isLoading
                                    ? "—"
                                    : stat.value.toLocaleString("vi-VN")}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
