import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { InferenceClient } from '@huggingface/inference';


const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY!);

const SYSTEM_PROMPT = `You are a dream interpreter and creative storyteller. 
You will receive a user's dream journal entry and your task is to turn it into a short, surreal, and imaginative story. 
Make it vivid, strange, and poetic — like something out of a dream. 
The story should be in the third person, use descriptive language, and capture the emotions or atmosphere of the dream.
Do not mention that it's a dream or refer back to the original entry. Just tell the story. Make sure the story is around 120-200 words.
`


export async function POST(request: NextRequest) {
    try {
        const { entry } = await request.json();
        
        if (typeof entry !== "string" || entry.trim().length < 5)   {
            return NextResponse.json(
                { error: "A valid dream entry is required." },
                { status: 400 }
            );
        }

        console.log("Received entry:", entry);

        const response = await hf.chatCompletion({
            model: "Qwen/Qwen2.5-7B-Instruct-1M",
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: entry }
            ],
            max_tokens: 400
        });

        const story = response.choices[0].message.content;

        if (!story) {
            return NextResponse.json(
                { error: "No story was generated" },
                { status: 500 }
            );
        }

        //const story = data?.[0]?.generated_text || "No story generated."

        return NextResponse.json({ story });
    } 
    catch (error) {
        console.error("Story generation error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
