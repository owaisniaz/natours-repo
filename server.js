const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config({ path: "./config.env" });
const app = require("./app");
const PORT = process.env.PORT;
const db = process.env.DATABASE_REMOTE.replace(
  "<PASSWORD>",
  process.env.DATABASE_PASSWORD,
);

// If MongoDB isn't reachable, Mongoose buffers queries and requests can "hang".
// Fail fast so the API returns quickly (and devs see the real cause).
mongoose.set("bufferCommands", false);

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION. Shutting down.");
  console.error(err);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION. Shutting down.");
  console.error(err);
  process.exit(1);
});

async function start() {
  try {
    await mongoose.connect(db, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
    console.log("DATABASE CONNECTED SUCCESSFULLY");

    app.listen(PORT, (err) => {
      if (err) return console.log("SERVER ERROR: ", err);
      console.log("SERVER IS RUNNING ON PORT ", PORT);
    });
  } catch (err) {
    console.error("DATABASE CONNECTION FAILED. Server not started.");
    console.error(err);
    process.exit(1);
  }
}

start();
