import { z } from "zod";

export const SelfEvaluationSchema = z.object({
  learningProblems: z.number().min(1).max(5),
  skills: z.number().min(1).max(5),
  consistency: z.number().min(1).max(5),
});

export type SelfEvaluation = z.infer<typeof SelfEvaluationSchema>;
