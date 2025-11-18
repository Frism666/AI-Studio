import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { FeatureID, ImageFile, Result } from '../types';
import { fileToBase64 } from "../utils/fileUtils";

// IMPORTANT: Do not expose this key publicly.
// It is assumed that process.env.API_KEY is securely managed.
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // In a real app, you'd want to handle this more gracefully.
  throw new Error("API_KEY is not set in environment variables.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const getModel = (featureId: FeatureID) => {
    switch (featureId) {
        case 'upgrade-image':
        case 'background-replacer':
            return 'gemini-2.5-flash-image';
        case 'image-generator':
            return 'imagen-4.0-generate-001';
        case 'auto-prompt-generator':
        case 'style-detector':
        case 'object-detector':
        case 'realism-score':
        case 'copy-pose':
        case 'storyboard-generator':
        case 'viral-idea-generator':
        case 'prompt-rewriter':
        case 'hashtag-generator': // Upgraded to Pro for better results
             return 'gemini-2.5-pro';
        default:
            return 'gemini-2.5-flash';
    }
}

const generateImagePart = (image: ImageFile) => {
    return {
        inlineData: {
            data: image.base64,
            mimeType: image.mimeType
        }
    };
};

export const runFeature = async (featureId: FeatureID, image: ImageFile | null, prompt?: string): Promise<Result[]> => {
    const model = getModel(featureId);
    
    if (featureId === 'image-generator') {
        if (!prompt) throw new Error("Prompt is required for image generation.");
        const response = await ai.models.generateImages({
            model: model,
            prompt: prompt,
            config: { numberOfImages: 1, aspectRatio: '1:1', outputMimeType: 'image/jpeg' },
        });

        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("Image generation failed.");
        }
        
        return [{
            type: 'image',
            title: 'Generated Image',
            content: `data:image/jpeg;base64,${response.generatedImages[0].image.imageBytes}`
        }];
    }

    if (featureId === 'upgrade-image' || featureId === 'background-replacer') {
        if (!image) throw new Error("Image is required.");
        if (!prompt) throw new Error("A text instruction is required.");

        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [generateImagePart(image), { text: prompt }] },
            config: { responseModalities: [Modality.IMAGE] },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (!imagePart || !imagePart.inlineData) throw new Error("Failed to generate edited image.");

        return [{
            type: 'image',
            title: 'Edited Image',
            content: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`
        }];
    }

    // Handle other text/json based features
    const parts: any[] = [];
    if (image) {
        parts.push(generateImagePart(image));
    }

    const getPromptForFeature = (): string => {
        switch (featureId) {
            case 'auto-prompt-generator': return "You are an expert prompt engineer. Analyze this image and generate 5 detailed, distinct prompts. Return a JSON object with these exact lowercase keys: 'realistic', 'anime', 'cinematic', 'universal', 'copy_style'.";
            case 'style-detector': return "Analyze the image and identify its properties: style (e.g., DSLR, cinematic), aspect ratio, ambiance (e.g., dreamy, horror), and quality (e.g., low-res, high-res). Return as a JSON object.";
            case 'object-detector': return "List all visual elements in the image: main objects, secondary objects, dominant colors, facial emotions if any, camera position, background details, and material textures. Return as a JSON object.";
            case 'caption-generator': return "You are a social media expert. Generate 5 engaging captions for this image. Return a JSON object with these exact lowercase keys: 'instagram', 'twitter', 'facebook', 'tiktok', 'linkedin'.";
            case 'hashtag-generator': return `You are a world-class social media growth strategist specializing in Instagram, TikTok, and X. Analyze the provided image in detail, including its subject matter, style, mood, colors, and potential audience. Then, generate a strategic set of hashtags designed for maximum reach and engagement. Use Google Search to find currently trending and relevant hashtags.
Return a JSON object with the following structure:
{
  "niche_specific": ["A list of 5-7 highly specific hashtags for the image's niche."],
  "broad_reach": ["A list of 5-7 popular, high-volume hashtags to reach a wider audience."],
  "community_engagement": ["A list of 3-5 hashtags that encourage engagement or connect with a specific community."],
  "local_indonesian": ["A list of 5 relevant hashtags for an Indonesian audience, if applicable to the image content."]
}`;
            case 'seo-identifier': return "Act as an SEO expert. Analyze this image. Suggest relevant keywords, the visual niche, content ideas, and categories. Use Google Search for current trends. Return a markdown formatted response.";
            case 'viral-idea-generator': return "Act as a viral content strategist. Analyze this image and current internet trends to generate viral content ideas. Include story angles, short-form video hooks, and comedy ideas. Use Google Search for trends. Return a markdown response and list search queries used.";
            case 'realism-score': return "Analyze the provided image and score its realism on a scale of 1 to 100. Provide a single integer score and a brief justification. Return as a JSON object with 'score' and 'justification' keys.";
            case 'copy-pose': return "Analyze the person's pose, camera angle, and expression in this image. Generate a detailed prompt to replicate this exact pose and framing with a different character or setting. Return as a markdown formatted prompt.";
            case 'watermark-detector': return "Analyze this image for any watermarks, logos, or overlaid text. Return a JSON object with a boolean 'hasWatermark' and a 'details' string explaining what was found, if anything.";
            case 'storyboard-generator': return "You are a filmmaker. This image is the first frame of a story. Generate a compelling 8-scene storyboard that continues the narrative. Describe each scene's visuals and action. Return as a markdown formatted list.";
            case 'prompt-rewriter': return `Take the following user description and rewrite it into a highly detailed, aesthetic, and effective prompt for an AI image generator. User description: "${prompt}"`;
            default: return prompt || 'Analyze this image.';
        }
    };

    parts.push({ text: getPromptForFeature() });
    
    const isJsonOutput = ['auto-prompt-generator', 'style-detector', 'object-detector', 'caption-generator', 'hashtag-generator', 'realism-score', 'watermark-detector'].includes(featureId);

    const useSearch = ['seo-identifier', 'viral-idea-generator', 'hashtag-generator'].includes(featureId);

    const config: any = {};
    // Do not set responseMimeType if using a tool like googleSearch, as it's unsupported.
    if (isJsonOutput && !useSearch) {
        config.responseMimeType = "application/json";
    }
    if (useSearch) {
        config.tools = [{googleSearch: {}}];
    }
    if(model === 'gemini-2.5-pro') config.thinkingConfig = { thinkingBudget: 32768 };


    const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        ... (Object.keys(config).length > 0 && { config })
    });

    const responseText = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    const results: Result[] = [];

    if (isJsonOutput) {
        try {
            // The model is instructed to return JSON, so we attempt to parse it.
            const jsonContent = JSON.parse(responseText);
            results.push({ type: 'json', title: 'Analysis Result', content: jsonContent });
        } catch(e) {
            // Fallback for malformed JSON or if the model fails to return valid JSON
            results.push({ type: 'text', title: 'Analysis Result (Raw)', content: responseText });
        }
    } else {
         results.push({ type: 'text', title: 'Analysis Result', content: responseText });
    }

    if (groundingChunks && groundingChunks.length > 0) {
        results.push({ type: 'grounding', title: 'Sources from Google Search', content: groundingChunks });
    }
    
    return results;
};

export const startChat = () => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a friendly and helpful AI assistant for the Image & Prompt Studio. Answer questions concisely.',
        },
    });
};