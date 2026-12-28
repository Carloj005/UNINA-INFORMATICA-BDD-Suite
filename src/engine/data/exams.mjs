import { EXAMS_2022_2023 } from './exams_2022_2023.mjs';
import { EXAMS_2024_2026 } from './exams_2024_2026.mjs';
import { COURSE_LABS } from './course_labs.mjs';
import { EXAMS_SIM_PART1 } from './exams_sim_part1.mjs';
import { EXAMS_SIM_PART2 } from './exams_sim_part2.mjs';

const OFFICIAL_EXAMS = [...EXAMS_2022_2023, ...EXAMS_2024_2026].map((e) => ({
  ...e,
  category: 'OFFICIAL',
}));

export const EXAMS = [
  ...OFFICIAL_EXAMS,
  ...COURSE_LABS,
  ...EXAMS_SIM_PART1,
  ...EXAMS_SIM_PART2,
];
