export const GRADING_SCALE = Object.freeze([
  { minimumPercentage: 97, grade: "A+", points: 4, arabic: "ممتاز" },
  { minimumPercentage: 93, grade: "A", points: 4, arabic: "ممتاز" },
  { minimumPercentage: 89, grade: "A-", points: 3.7, arabic: "ممتاز" },
  { minimumPercentage: 84, grade: "B+", points: 3.3, arabic: "جيد جدًا" },
  { minimumPercentage: 80, grade: "B", points: 3, arabic: "جيد جدًا" },
  { minimumPercentage: 76, grade: "B-", points: 2.7, arabic: "جيد جدًا" },
  { minimumPercentage: 73, grade: "C+", points: 2.3, arabic: "جيد" },
  { minimumPercentage: 70, grade: "C", points: 2, arabic: "جيد" },
  { minimumPercentage: 67, grade: "C-", points: 1.7, arabic: "جيد" },
  { minimumPercentage: 64, grade: "D+", points: 1.3, arabic: "مقبول" },
  { minimumPercentage: 60, grade: "D", points: 1, arabic: "مقبول" },
  { minimumPercentage: 0, grade: "F", points: 0, arabic: "ضعيف" },
]);

export const ACADEMIC_RULES = Object.freeze({
  maximumGpa: 4,
  minimumPassingPercentage: 60,
  minimumGraduationCgpa: 2,
  graduationCreditHours: 132,
  marksPerCreditHour: 50,
  finalExamWeight: 0.7,
  otherAssessmentWeight: 0.3,
  minimumFinalExamRatio: 0.3,
});
