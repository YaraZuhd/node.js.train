export const PORT = process.env.PORT || 3000;

export const JWT_SECRET = process.env.JWT_SECRET || "";

export const DB = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432", 10),
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "ecommerce",
};

export const isProduction = process.env.NODE_ENV === "production";

/** Fail fast at startup if required configuration is missing. */
export const assertConfig = () => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not set. Copy .env.example to .env and set it.");
  }
};
