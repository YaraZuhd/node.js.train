import * as jwt from "jsonwebtoken";

export const tokenFor = (userId: number, email = "user@test.com") =>
  jwt.sign({ userId, email }, process.env.JWT_SECRET as string, { expiresIn: "1h" });

export const fakeRes = () => {
  const res: any = { locals: {} };
  res.status = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
