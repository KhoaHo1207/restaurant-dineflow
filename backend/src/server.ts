import app from "@/app.js";
import { env } from "@/config/env.js";

const PORT = env.PORT;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT} on ${env.NODE_ENV} mode`);
});

export default server;
