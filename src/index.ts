import app from "./app";
import { PORT, assertConfig } from "./config";
import  {AppDataSource}  from "./db";

async function main() {
  try {
    assertConfig();
    await AppDataSource.initialize();
    app.listen(PORT);
    console.log("Server on port", PORT);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

main();
