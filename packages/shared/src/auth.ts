import { z } from "zod";
import { PlanSchema, RoleSchema } from "./roles.js";

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterSchema = LoginSchema.extend({
  name: z.string().min(1),
  organisationName: z.string().min(1),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: RoleSchema,
  plan: PlanSchema,
  organisationId: z.string(),
  organisationName: z.string(),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;
