import test from "node:test";
import assert from "node:assert/strict";
import { ACADEMIC_RULES, GRADING_SCALE } from "../config/gradingScale.js";
import {
  calculateEarnedCreditHours,
  calculateFinalExamRequirement,
  calculateGradeFromMarks,
  calculateWeightedGpa,
  gradeForPercentage,
  simulateGpa,
} from "./academicCalculations.js";

test("each official percentage boundary maps to the approved letter and points", () => {
  const expected = [[97, "A+", 4], [93, "A", 4], [89, "A-", 3.7], [84, "B+", 3.3], [80, "B", 3], [76, "B-", 2.7], [73, "C+", 2.3], [70, "C", 2], [67, "C-", 1.7], [64, "D+", 1.3], [60, "D", 1], [0, "F", 0]];
  assert.deepEqual(GRADING_SCALE.map(({ minimumPercentage, grade, points }) => [minimumPercentage, grade, points]), expected);
  for (const [minimum, grade, points] of expected) {
    assert.equal(gradeForPercentage(minimum).grade, grade);
    assert.equal(gradeForPercentage(minimum).points, points);
  }
  assert.deepEqual([gradeForPercentage(97).grade, gradeForPercentage(97).points], ["A+", 4]);
  assert.deepEqual([gradeForPercentage(93).grade, gradeForPercentage(93).points], ["A", 4]);
  assert.equal(gradeForPercentage(59.99).grade, "F");
  assert.equal(gradeForPercentage(96.99).grade, "A");
  assert.equal(gradeForPercentage(92.99).grade, "A-");
  assert.equal(gradeForPercentage(-1), null);
});

test("weighted GPA, previous CGPA and missing grades use only gradeable credit hours", () => {
  const result = calculateWeightedGpa([
    { grade: "A+", creditHours: 2 },
    { grade: "C", creditHours: 3 },
    { grade: "", creditHours: 4 },
    { grade: "A", creditHours: 0 },
    { grade: "A", creditHours: 1, status: "in_progress" },
  ], { cgpa: 3, creditedHours: 2 });
  assert.equal(result.gpa, 20 / 7);
  assert.equal(result.qualityPoints, 20);
  assert.equal(result.creditHours, 7);
  assert.equal(result.gradeableCount, 2);
  assert.equal(result.skippedCount, 3);
  assert.equal(calculateWeightedGpa([]).gpa, null);
});

test("marks preview keeps final verification separate and applies 30 percent of final maximum", () => {
  const unknownFinal = calculateGradeFromMarks(80, 100, "", 70);
  assert.equal(unknownFinal.finalExamVerified, false);
  assert.equal(unknownFinal.minimumFinalMarks, 21);
  const failedFinal = calculateGradeFromMarks(80, 100, 20, 70);
  assert.equal(failedFinal.grade.grade, "F");
  assert.equal(failedFinal.passed, false);
  assert.equal(calculateGradeFromMarks(80, 100, 21, 70).passed, true);
  assert.equal(calculateGradeFromMarks(101, 100, 21, 70).error, "invalid-input");
  assert.equal(ACADEMIC_RULES.marksPerCreditHour, 50);
});

test("final calculator reports exact fractional minimums and impossible targets", () => {
  const target = calculateFinalExamRequirement({ courseMaximum: 100, obtainedMarks: 25, finalMaximum: 70, targetPercentage: 93 });
  assert.equal(target.requiredMarks, 68);
  assert.equal(calculateFinalExamRequirement({ courseMaximum: 150, obtainedMarks: 45, finalMaximum: 105, targetPercentage: 60 }).minimumFinalMarks, 31.5);
  const impossible = calculateFinalExamRequirement({ courseMaximum: 100, obtainedMarks: 0, finalMaximum: 60, targetPercentage: 97 });
  assert.equal(impossible.possible, false);
  assert.equal(impossible.bestAchievableGrade, "D");
});

test("graduation hours deduplicate repeats and exclude failed results", () => {
  assert.equal(calculateEarnedCreditHours([
    { subjectKey: "one", status: "graded", passed: true, creditHours: 2 },
    { subjectKey: "one", status: "graded", passed: true, creditHours: 2.5 },
    { subjectKey: "fail", status: "graded", passed: false, creditHours: 4 },
    { subjectKey: "pending", status: "in_progress", passed: true, creditHours: 3 },
  ]), 2.5);
});

test("simulations stay separate from saved results and flag targets above 4", () => {
  const original = [{ grade: "A", creditHours: 3 }];
  const copy = structuredClone(original);
  const result = simulateGpa({ currentQualityPoints: 6, currentGpaHours: 2, futureCourses: original, futureCreditHours: 10, targetCgpa: 4.2 });
  assert.equal(result.expectedGpa, 3.6);
  assert.equal(result.requiredFutureGpa, 4.44);
  assert.equal(result.targetPossible, false);
  assert.deepEqual(original, copy);
  assert.equal(simulateGpa({ currentQualityPoints: 0, currentGpaHours: 1, futureCourses: [], futureCreditHours: 0, targetCgpa: 5 }).targetPossible, false);
});
