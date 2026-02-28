import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import PDFDocument from "pdfkit";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);

app.use(express.static(path.join(__dirname, "public")));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/summarize", async (req, res) => {
  try {
    const { transcript } = req.body;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Summarize meeting clearly in professional format." },
        { role: "user", content: transcript }
      ]
    });

    res.json({ summary: response.choices[0].message.content });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error generating summary" });
  }
});

app.post("/download", (req, res) => {
  const { summary } = req.body;

  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=MeetingSummary.pdf");

  doc.pipe(res);
  doc.fontSize(18).text("AI Meeting Summary", { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(summary);
  doc.end();
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});