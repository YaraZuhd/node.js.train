import { checkJwt } from "../src/middlewares/checkJwt";
import { checkRole } from "../src/middlewares/checkRole";
import { User } from "../src/entity/User";
import { fakeRes, tokenFor } from "./helpers";

afterEach(() => jest.restoreAllMocks());

describe("checkJwt", () => {
  it("rejects a request with no token", () => {
    const res = fakeRes();
    const next = jest.fn();
    checkJwt({ headers: {} } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a tampered token", () => {
    const res = fakeRes();
    const next = jest.fn();
    const bad = tokenFor(1).slice(0, -3) + "abc";
    checkJwt({ headers: { authorization: `Bearer ${bad}` } } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts a valid token and exposes the payload", () => {
    const res = fakeRes();
    const next = jest.fn();
    checkJwt({ headers: { authorization: `Bearer ${tokenFor(7)}` } } as any, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.locals.jwtPayload.userId).toBe(7);
  });
});

describe("checkRole", () => {
  const run = async (roles: string[]) => {
    const res = fakeRes();
    res.locals.jwtPayload = { userId: 1 };
    const next = jest.fn();
    await checkRole(roles)({} as any, res, next);
    return { res, next };
  };

  it("lets an allowed role through", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue({ role: "admin" } as any);
    const { next } = await run(["admin"]);
    expect(next).toHaveBeenCalled();
  });

  it("blocks a role that is not allowed", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue({ role: "user" } as any);
    const { res, next } = await run(["admin"]);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("responds (does not hang) when the user does not exist", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue(null);
    const { res, next } = await run(["admin"]);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("responds with 500 when the database fails", async () => {
    jest.spyOn(User, "findOneBy").mockRejectedValue(new Error("db down"));
    const { res } = await run(["admin"]);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});
