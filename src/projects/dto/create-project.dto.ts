import z from 'zod';

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export type CreateProjectDto = z.infer<typeof createProjectSchema>;
