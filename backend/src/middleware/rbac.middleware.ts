import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware.js";

type Role = "ADMIN" | "COORDINATOR" | "MONITOR";

export function authorize(...allowedRoles: Role[]) {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403).json({
        message: "You do not have permission to perform this action",
      });
      return;
    }

    next();
  };
}