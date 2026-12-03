import type { UserRole } from "@/models/user.model.js";

export type AuthUser = {
  userId: string;
  role: UserRole;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
