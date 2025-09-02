const path = require("path");
const express = require("express");
const ejs = require("ejs");
const cookieParser = require("cookie-parser");
const app = express();


const { initRouter } = require("./router");
const { useAppConfig } = require("./config");
const { initDatabase } = require("./mysql");

async function bootstrap() {
  const { PORT } = useAppConfig();

  await initDatabase();

  
  app.use(cookieParser())
  app.set("view engine", "ejs");
  app.set("views", path.resolve(__dirname, "views"));

  app.use(express.static(path.resolve(__dirname, "../public")));
  app.use(express.json());

  await initRouter(app);

  app.listen(PORT, () => console.log("Server started on port 3000"));
}

try {
  bootstrap();
} catch (error) {
  console.error(error);
  process.exit(1);
}
