require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function list() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // There isn't a direct listModels in the SDK easily accessible this way, 
    // but we can try a few standard ones.
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro"];
    for (const m of models) {
      try {
        const model = genAI.getGenerativeModel({ model: m });
        const res = await model.generateContent("hi");
        console.log(`Model ${m} WORKS!`);
      } catch (e) {
        console.log(`Model ${m} FAILED: ${e.message}`);
      }
    }
  } catch (err) {
    console.error(err);
  }
}

list();
