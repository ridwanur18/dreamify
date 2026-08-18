import { InferenceClient } from "@huggingface/inference";
import { NextRequest, NextResponse } from "next/server";

const hf = new InferenceClient(
    process.env.HUGGINGFACE_API_KEY!
);

export async function POST(req: NextRequest) {
    try {
        const { prompt } = await req.json();

        if (!prompt || typeof prompt !== "string") {
            return NextResponse.json(
                { error: "Prompt is required" },
                { status: 400 }
            );
        }

        console.log("Starting FLUX image generation...");

        const result = await hf.textToImage({
            model: "black-forest-labs/FLUX.1-dev",
            inputs: prompt,
            provider: "auto",
        });

        // Runtime result from textToImage is an image Blob.
        const imageBlob = result as unknown as Blob;

        console.log(
            "FLUX image generated:",
            imageBlob.type,
            imageBlob.size
        );

        return new Response(imageBlob, {
            status: 200,
            headers: {
                "Content-Type": imageBlob.type || "image/jpeg",
            },
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error(
                "FLUX Image Generation Error:",
                err.message
            );
        } else {
            console.error(
                "FLUX Image Generation Error:",
                err
            );
        }

        return NextResponse.json(
            { error: "Failed to generate image" },
            { status: 500 }
        );
    }
}