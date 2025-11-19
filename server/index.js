const express = require('express');
const connectDB = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());

connectDB().then((db) => {
  const usersCollection = db.collection("users");

  app.get('/', async (req, res) => {
    const users = await usersCollection.find().toArray();
    res.json(users);
  });

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
});
