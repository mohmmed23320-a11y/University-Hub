import { ACADEMIC_RULES, GRADING_SCALE } from "../config/gradingScale.js";

export function gradeForPercentage(percentage) {
  const value = Number(percentage);
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  return GRADING_SCALE.find((grade) => value >= grade.minimumPercentage) || null;
}

export function gradeForLetter(letter) {
  return GRADING_SCALE.find((grade) => grade.grade === letter) || null;
}

export function calculateGradeFromMarks(obtainedMarks, maximumMarks, finalExamMarks, finalExamMaximum) {
  const obtained = Number(obtainedMarks);
  const maximum = Number(maximumMarks);
  const finalMax = Number(finalExamMaximum);
  const finalScore = finalExamMarks === "" || finalExamMarks === null || finalExamMarks === undefined ? null : Number(finalExamMarks);
  if (!Number.isFinite(obtained) || !Number.isFinite(maximum) || maximum <= 0 || obtained < 0 || obtained > maximum ||
      !Number.isFinite(finalMax) || finalMax < 0 || (finalScore !== null && (!Number.isFinite(finalScore) || finalScore < 0 || finalScore > finalMax))) {
    return { error: "invalid-input" };
  }
  const percentage = obtained / maximum * 100;
  const minimumFinalMarks = finalMax > 0 ? finalMax * ACADEMIC_RULES.minimumFinalExamRatio : null;
  const finalExamVerified = finalMax === 0 || finalScore !== null;
  const failedFinalRequirement = finalExamVerified && finalMax > 0 && finalScore < minimumFinalMarks;
  const grade = failedFinalRequirement ? GRADING_SCALE.at(-1) : gradeForPercentage(percentage);
  return { percentage, grade, finalExamVerified, minimumFinalMarks, failedFinalRequirement, passed: percentage >= ACADEMIC_RULES.minimumPassingPercentage && !failedFinalRequirement };
}

export function calculateWeightedGpa(rows, previous = {}) {
  const eligible = (rows || []).flatMap((row) => {
    const grade = row.grade ? gradeForLetter(row.grade) : row.percentage !== undefined ? gradeForPercentage(Number(row.percentage)) : null;
    const creditHours = Number(row.creditHours);
    if (!grade || !Number.isFinite(creditHours) || creditHours <= 0 || row.status === "in_progress" || row.status === "withdrawn") return [];
    return [{ grade, creditHours, key: row.subjectKey || row.key }];
  });
  const priorHours = Number(previous.creditedHours || 0);
  const priorQualityPoints = priorHours * Number(previous.cgpa || 0);
  const hours = eligible.reduce((sum, row) => sum + row.creditHours, 0) + priorHours;
  const qualityPoints = eligible.reduce((sum, row) => sum + row.grade.points * row.creditHours, 0) + priorQualityPoints;
  return { gpa: hours ? qualityPoints / hours : null, qualityPoints, creditHours: hours, gradeableCount: eligible.length, skippedCount: (rows || []).length - eligible.length };
}

export function calculateFinalExamRequirement({ courseMaximum, obtainedMarks, finalMaximum, targetPercentage }) {
  const course = Number(courseMaximum); const obtained = Number(obtainedMarks);
  const finalMax = Number(finalMaximum); const target = Number(targetPercentage);
  if (![course, obtained, finalMax, target].every(Number.isFinite) || course <= 0 || obtained < 0 || obtained > course ||
      finalMax < 0 || finalMax > course || target < 0 || target > 100) return { error: "invalid-input" };
  const targetMarks = course * target / 100;
  const minimumFinalMarks = finalMax * ACADEMIC_RULES.minimumFinalExamRatio;
  const requiredMarks = Math.max(targetMarks - obtained, minimumFinalMarks, 0);
  const bestAchievablePercentage = Math.min(100, (obtained + finalMax) / course * 100);
  const possible = requiredMarks <= finalMax;
  const bestGrade = gradeForPercentage(bestAchievablePercentage);
  return { targetMarks, minimumFinalMarks, requiredMarks, possible, bestAchievablePercentage, bestAchievableGrade: possible ? bestGrade.grade : bestAchievablePercentage < 60 ? "F" : bestGrade.grade };
}

export function simulateGpa({ currentQualityPoints = 0, currentGpaHours = 0, futureCourses = [], futureCreditHours = null, targetCgpa = null }) {
  const points = Number(currentQualityPoints); const hours = Number(currentGpaHours);
  if (!Number.isFinite(points) || points < 0 || !Number.isFinite(hours) || hours < 0 || !Array.isArray(futureCourses)) return { error: "invalid-input" };
  let futureQualityPoints = 0; let futureHours = 0;
  for (const course of futureCourses) {
    const grade = course.grade ? gradeForLetter(course.grade) : null;
    const gradePoints = grade?.points ?? Number(course.gradePoints);
    const creditHours = Number(course.creditHours);
    if (!Number.isFinite(gradePoints) || gradePoints < 0 || gradePoints > ACADEMIC_RULES.maximumGpa || !Number.isFinite(creditHours) || creditHours <= 0) return { error: "invalid-future-course" };
    futureQualityPoints += gradePoints * creditHours;
    futureHours += creditHours;
  }
  const target = targetCgpa === null || targetCgpa === "" ? null : Number(targetCgpa);
  if (target !== null && (!Number.isFinite(target) || target < 0)) return { error: "invalid-target" };
  const targetHours = futureCreditHours === null ? futureHours : Number(futureCreditHours);
  if (!Number.isFinite(targetHours) || targetHours < futureHours) return { error: "invalid-future-hours" };
  const requiredFutureGpa = target === null || !targetHours ? null : (target * (hours + targetHours) - points) / targetHours;
  return {
    expectedGpa: hours + futureHours ? (points + futureQualityPoints) / (hours + futureHours) : null,
    futureQualityPoints,
    futureHours,
    targetHours,
    requiredFutureGpa,
    targetPossible: target === null || (target <= ACADEMIC_RULES.maximumGpa && (requiredFutureGpa === null || requiredFutureGpa <= ACADEMIC_RULES.maximumGpa)),
  };
}

export function calculateEarnedCreditHours(records) {
  const earned = new Map();
  for (const record of records || []) {
    if (record.status !== "graded" || record.passed !== true) continue;
    const key = record.subjectKey || record.subjectId || record.subjectName;
    const credits = Number(record.creditHours) || 0;
    if (!earned.has(key) || credits > earned.get(key)) earned.set(key, credits);
  }
  return [...earned.values()].reduce((sum, credits) => sum + credits, 0);
}
