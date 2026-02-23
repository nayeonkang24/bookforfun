import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.post('/api/generate', async (req, res) => {
    const { apiKey, bookTitle } = req.body;

    if (!apiKey || !bookTitle) {
        return res.status(400).json({ error: 'API Key and Book Title are required' });
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Changed to gemini-1.5-flash as gemini-3-flash-preview might be a typo or restricted

        const prompt = `
      책 제목: "${bookTitle}"
      
      중고등학생이 이 책을 읽고 싶어지도록 흥미를 유발하는 내용을 생성해주세요. 다음 조건들을 지켜주세요:
      
      1. 3~5줄 요약 (스포일러 최소화)
      2. 중고등학생 눈높이의 흥미 유발 설명 (활기차고 친근한 말투)
      3. 읽어야 하는 이유 3가지 (번호 매겨서)
      4. 비슷한 책 3권 추천 (작가 포함)
      5. 책을 읽고 싶게 만드는 강렬한 5줄 Hook 문구
      
      모든 내용은 한국어로 작성해줘.
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ result: text });
    } catch (error: any) {
        console.error('Error generating content:', error);
        res.status(500).json({ error: error.message || 'Failed to generate content' });
    }
});

app.listen(port, () => {
    console.log(\`Server running at http://localhost:\${port}\`);
});
