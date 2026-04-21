import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    const { role } = await req.json();

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
Generate a professional resume for a ${role}.

Return ONLY valid JSON. Do NOT include markdown or code blocks.

{
  "summary": "short professional summary",
  "skills": "comma separated skills",
  "experience": [
    {
      "title": "job title",
      "company": "company name",
      "description": "work description"
    }
  ],
  "education": [
    {
      "degree": "degree name",
      "institution": "college name"
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

let parsed;

try {
  // 🔥 Remove markdown wrappers if present
  const cleanText = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  parsed = JSON.parse(cleanText);

} catch (e) {
  console.log("❌ RAW AI RESPONSE:", text); // 👈 debug
  return Response.json({ success: false, error: "Invalid AI response" });
}

    return Response.json({ success: true, data: parsed });

  } catch (error) {
    console.error(error);
    return Response.json({ success: false, error: error.message });
  }
}