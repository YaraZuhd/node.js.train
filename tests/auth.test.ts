import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app";
import { User } from "../src/entity/User";
import { Cart } from "../src/entity/Cart";
import { tokenFor } from "./helpers";

afterEach(() => jest.restoreAllMocks());

describe("POST /login", () => {
  const stored = () =>
    ({ id: 1, email: "a@test.com", role: "user", password: bcrypt.hashSync("secret123"),
       validatenonhashpassword(p: string) { return bcrypt.compareSync(p, this.password); } } as any);

  it("returns 400 when email or password is missing", async () => {
    const res = await request(app).post("/login").send({ email: "a@test.com" });
    expect(res.status).toBe(400);
  });

  it("returns 400 for a wrong password", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue(stored());
    const res = await request(app).post("/login").send({ email: "a@test.com", password: "nope" });
    expect(res.status).toBe(400);
  });

  it("returns 404 for an unknown user", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue(null);
    const res = await request(app).post("/login").send({ email: "x@test.com", password: "secret123" });
    expect(res.status).toBe(404);
  });

  it("returns a token and never leaks the password hash", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue(stored());
    const res = await request(app).post("/login").send({ email: "a@test.com", password: "secret123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe("a@test.com");
    expect(res.body.user.password).toBeUndefined();
  });
});

describe("POST /signup", () => {
  const body = {
    firstname: "A", lastname: "B", gender: "female", phone: "123",
    email: "new@test.com", password: "secret123", address: "Somewhere",
  };

  it("rejects an invalid body with 400", async () => {
    const res = await request(app).post("/signup").send({ email: "not-an-email" });
    expect(res.status).toBe(400);
  });

  it("forces the role to 'user' even if the client asks for admin", async () => {
    jest.spyOn(Cart.prototype, "save").mockResolvedValue({} as any);
    jest.spyOn(User.prototype, "save").mockResolvedValue({} as any);
    // BaseEntity.create needs a live DataSource; stand in for it with a plain merge
    jest.spyOn(User, "create").mockImplementation(((data: any) => Object.assign(new User(), data)) as any);
    const res = await request(app).post("/signup").send({ ...body, role: "admin" });
    expect(res.status).toBe(200);
    expect(res.body.role).toBe("user");
    expect(res.body.password).toBeUndefined();
  });
});

describe("protected routes", () => {
  it("GET /users without a token is 401", async () => {
    const res = await request(app).get("/users");
    expect(res.status).toBe(401);
  });

  it("GET /users as a normal user is 403", async () => {
    jest.spyOn(User, "findOneBy").mockResolvedValue({ role: "user" } as any);
    const res = await request(app).get("/users").set("Authorization", `Bearer ${tokenFor(2)}`);
    expect(res.status).toBe(403);
  });
});
