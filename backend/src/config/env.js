const requireEnv = (key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`);
  }
};

const validateEnv = () => {
  requireEnv("JWT_SECRET");
  requireEnv("MONGO_URI");
};

module.exports = { validateEnv };
