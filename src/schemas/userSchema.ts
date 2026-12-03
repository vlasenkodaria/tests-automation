import { z } from 'zod';

export const UserCreatedSchema = z.object({
  userID: z.string().uuid(),
  username: z.string(),
  books: z.array(z.unknown()),
});

export const TokenSchema = z.object({
  token: z.string(),
  expires: z.string(),
  status: z.string(),
  result: z.string(),
});

export type UserCreated = z.infer<typeof UserCreatedSchema>;
export type Token = z.infer<typeof TokenSchema>;
