import { GoogleGenAI } from '@google/genai';
import { GEMINI_API_KEY, GOOGLE_TTS_API_KEY, REPLICATE_API_TOKEN, SDXL_MODEL_VERSION } from '@env';

export interface VideoScene {
  id: number;
  tamilText: string;
  imagePrompt: string;
  duration: number;
  imagePath?: string;
  audioPath?: string;
}

export interface GeneratedScript {
  title: string;
  scenes: VideoScene[];
}

export class AIService {
  static async generateScript(
    topic: string,
    style: string,
    duration: number,
    customPrompt?: string
  ): Promise<GeneratedScript> {
    console.log('🤖 Generating Tamil script with Gemini 1.5 Flash...');

    const prompt = `
    You are a Tamil educational content creator. Generate a video script for a ${duration}-second video.
    
    Topic: ${topic}
    Visual Style: ${style}
    ${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}
    
    Return ONLY valid JSON in this exact format:
    {
      "title": "Video title in Tamil",
      "scenes": [
        {
          "id": 1,
          "tamilText": "Tamil text for narration",
          "imagePrompt": "English prompt for ${style} style image generation",
          "duration": 5
        }
      ]
    }
    
    Requirements:
    - Total duration should be approximately ${duration} seconds
    - Use proper Tamil text for narration
    - Create engaging educational content
    - Image prompts should be in English for AI generation
    - Generate 3-6 scenes depending on duration
    `;

    try {
      // Initialize Google Generative AI client
      const genAI = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
      });

      const response = await genAI.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: prompt
      });

      const rawText = response.text ?? "";
      console.log('📝 Gemini response received:', rawText);


      // Remove markdown ```
      const jsonString = rawText.replace(/```json|```/g, '').trim();
      console.log('🔧 Cleaned JSON string:', jsonString);

      const script = JSON.parse(jsonString);
      console.log('✅ Script generated:', script);

      return script;
    } catch (error) {
      console.error('❌ Script generation failed:', error);
      console.log('🔄 Using fallback script generation...');

      // Fallback script generation for demo purposes
      return {
        title: `${topic} - Tamil Educational Video`,
        scenes: [
          {
            id: 1,
            tamilText: `${topic} பற்றி நாம் இன்று கற்றுக்கொள்ளப் போகிறோம்.`,
            imagePrompt: `Educational illustration about ${topic} in ${style} style`,
            duration: Math.floor(duration / 3)
          },
          {
            id: 2,
            tamilText: `இது மிகவும் சுவாரசியமான தலைப்பு மற்றும் பல விஷயங்களை உள்ளடக்கியது.`,
            imagePrompt: `Detailed ${style} illustration showing key concepts of ${topic}`,
            duration: Math.floor(duration / 3)
          },
          {
            id: 3,
            tamilText: `இந்த அறிவை நாம் நமது வாழ்க்கையில் பயன்படுத்தலாம்.`,
            imagePrompt: `Practical application of ${topic} in ${style} artistic style`,
            duration: Math.floor(duration / 3)
          }
        ]
      };
    }
  }

  static async generateImage(prompt: string): Promise<string> {
    console.log('🎨 Generating image with Google Imagen-4...');

    try {
      // Start generation with Google Imagen-4
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${REPLICATE_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          version: "google/imagen-4",
          input: {
            prompt: prompt,
            aspect_ratio: "9:16", // Mobile video format
            safety_filter_level: "block_medium_and_above"
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Replicate API error: ${response.status}`);
      }

      const prediction = await response.json();

      // Poll for completion
      let result = prediction;
      while (result.status !== 'succeeded' && result.status !== 'failed') {
        await new Promise(resolve => setTimeout(resolve, 3000)); // Imagen-4 may take longer

        const statusResponse = await fetch(result.urls.get, {
          headers: { 'Authorization': `Token ${REPLICATE_API_TOKEN}` }
        });
        result = await statusResponse.json();
      }

      if (result.status === 'failed') {
        throw new Error('Imagen-4 generation failed');
      }

      console.log('✅ Imagen-4 image generated successfully');
      console.log('📋 Imagen-4 output:', result.output);
      
      // Handle different Imagen-4 output formats
      if (Array.isArray(result.output)) {
        return result.output[0]; // Return first image URL if array
      } else if (typeof result.output === 'string') {
        return result.output; // Return direct URL if string
      } else if (result.output && result.output.url) {
        return result.output.url; // Return URL property if object
      } else {
        throw new Error('Unexpected Imagen-4 output format');
      }
    } catch (error) {
      console.error('❌ Imagen-4 generation failed:', error);
      console.log('🔄 Using placeholder image...');

      // Return a placeholder for demo purposes
      return `https://via.placeholder.com/720x1280/374151/9CA3AF?text=${encodeURIComponent(prompt.substring(0, 50))}`;
    }
  }

  static async generateAudio(tamilText: string): Promise<string> {
    console.log('🔊 Generating Tamil audio with Google Cloud TTS REST API...');
    
    try {
      // Log the Tamil text being processed
      console.log('🎤 Processing Tamil text:', tamilText.substring(0, 100) + '...');
      
      // Google Cloud TTS REST API endpoint
      const ttsEndpoint = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${GOOGLE_TTS_API_KEY}`;
      
      // Construct TTS request payload
      const requestBody = {
        input: {
          text: tamilText
        },
        voice: {
          languageCode: 'ta-IN', // Tamil (India)
          ssmlGender: 'NEUTRAL'
        },
        audioConfig: {
          audioEncoding: 'MP3',
          speakingRate: 0.9, // Slightly slower for educational content
          pitch: 0.0
        }
      };
      
      console.log('🌐 Making TTS API request...');
      
      // Make REST API call to Google Cloud TTS
      const response = await fetch(ttsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        throw new Error(`Google TTS API error: ${response.status} - ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (!data.audioContent) {
        throw new Error('No audio content received from Google TTS API');
      }
      
      // In a real implementation, you would:
      // 1. Decode the base64 audioContent
      // 2. Save it as an MP3 file using React Native file system
      // 3. Return the file path
      
      // For now, we'll return a success indicator with the audio data reference
      const audioFileName = `tamil_tts_${Date.now()}.mp3`;
      console.log('✅ Tamil audio generated successfully via Google TTS API');
      console.log('📦 Audio content length:', data.audioContent.length, 'characters (base64)');
      
      // In production, save the decoded audio file here
      // const audioPath = await saveAudioFile(data.audioContent, audioFileName);
      
      return audioFileName;
      
    } catch (error) {
      console.error('❌ Google TTS API failed:', error);
      console.log('🔄 Using fallback audio generation...');
      
      // Fallback to mock audio
      const fallbackFileName = `fallback_tamil_audio_${Date.now()}.mp3`;
      return fallbackFileName;
    }
  }
}
