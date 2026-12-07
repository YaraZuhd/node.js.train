import request from "supertest";
import app from "../src/app";
import { User } from "../src/entity/User";
import { tokenFor } from "./helpers";

beforeEach(() => {
  // checkRole runs first on this route: let it see a normal, existing user
  jest.spyOn(User, "findOneBy").mockResolvedValue({ id: 1, role: "user" } as any);
});

afterEach(() => jest.restoreAllMocks());

describe("POST /orders", () => {
  it("returns 404 instead of crashing when the user has no cart", async () => {
    jest.spyOn(User, "findOne").mockResolvedValue({ id: 1, cart: null, orders: [] } as any);
    const res = await request(app).post("/orders").set("Authorization", `Bearer ${tokenFor(1)}`).send({});
    expect(res.status).toBe(404);
  });

  it("returns 404 when the token's user no longer exists", async () => {
    jest.spyOn(User, "findOne").mockResolvedValue(null);
    const res = await request(app).post("/orders").set("Authorization", `Bearer ${tokenFor(99)}`).send({});
    expect(res.status).toBe(404);
  });

  it("requires authentication", async () => {
    const res = await request(app).post("/orders").send({});
    expect(res.status).toBe(401);
  });
});
