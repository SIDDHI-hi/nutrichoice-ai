// server.js
const express = require("express");
const multer = require("multer");
const dotenv = require("dotenv");
const { Model } = require("clarifai-nodejs");

dotenv.config();
const app = express();
const upload = multer();

app.use(express.json());

const model = new Model({
  modelId: "food-item-v1-recognition", // or food-image-recognition-model
  authConfig: {
    pat: process.env.CLARIFAI_PAT,
    userId: process.env.CLARIFAI_USER_ID,
    appId: process.env.CLARIFAI_APP_ID,
  },
});

// Endpoint for URL-based image
app.post("/api/predict-url", async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const result = await model.predictByUrl({ url: imageUrl });
    const concepts = result?.[0]?.outputs?.[0]?.data?.concepts ?? [];
    res.json({ concepts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Prediction failed" });
  }
});

// Endpoint for file upload
app.post("/api/predict-file", upload.single("image"), async (req, res) => {
  try {
    const buffer = req.file.buffer;
    const result = await model.predictByBytes({ inputBytes: buffer, inputType: "image" });
    const concepts = result?.[0]?.outputs?.[0]?.data?.concepts ?? [];
    res.json({ concepts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Prediction failed" });
  }
});

app.listen(3000, () => console.log("NutriChoice AI backend running at http://localhost:3000"));
