// db.js
const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://karthikganti1234:6LIqLpI4Xnoirv8r@skilllinkcluster.iiorzju.mongodb.net/?retryWrites=true&w=majority&appName=SkillLinkCluster";

const client = new MongoClient(uri);

async function connectDB() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB Atlas");
    return client.db("SkillLink"); // You can create/use any DB name here
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    throw err;
  }
}

module.exports = connectDB;
