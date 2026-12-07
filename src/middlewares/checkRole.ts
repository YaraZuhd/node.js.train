import { Request, Response, NextFunction } from "express";
import { User } from "../entity/User";

export const checkRole = (roles: Array<string>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    //Get the user ID from previous middleware
    const id = res.locals.jwtPayload.userId;

    //Get user role from the database
    try {
      const user = await User.findOneBy({ id: parseInt(id) });
      if (!user) {
        res.status(401).send({ message: "user not found" });
        return;
      }
      if (roles.indexOf(user.role) > -1) {
        next();
        return;
      }
      res.status(403).send({ message: "role not allowed" });
    } catch (error) {
      res.status(500).send({ message: "could not verify role" });
    }
  };
};
