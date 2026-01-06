const dotenv = require("dotenv");
const app = require("./app");
const { connectDb } = require("./config/db");
const { validateEnv } = require("./config/env");

dotenv.config();

const PORT = process.env.PORT || 4000;

try {
  validateEnv();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

connectDb()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      if (process.env.NODE_ENV !== "production") {
        console.log(`API running on http://0.0.0.0:${PORT}`);
      }
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
