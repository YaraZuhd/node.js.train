import "reflect-metadata"
import { DataSource } from "typeorm";
import { DB, isProduction } from "./config";
import { Cart } from "./entity/Cart";
import { Category } from "./entity/Category";
import { Order } from "./entity/Order";
import { OrderItems } from "./entity/orderItems";
import { Product } from "./entity/Product";
import { User } from "./entity/User";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: DB.host,
  port: DB.port,
  username: DB.username,
  password: DB.password,
  database: DB.database,
  // Auto schema sync is convenient in development; use migrations in production.
  synchronize: !isProduction,
  entities: [User,Product,Category,Order,Cart,OrderItems],
});
