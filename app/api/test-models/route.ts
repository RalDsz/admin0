import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface TestModelRequest {
  modelName: string;
  testPrompt?: string;
}

export async function GET(request: NextRequest) {
  try {
    if (!process.env.GOOGLE_API_KEY) {
      return NextResponse.json({
        success: false,
        error: 'Google API key not found in environment variables'
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'API key is configured. Use POST to test specific models.',
      suggestedModels: [
        'gemini-1.5-flash-latest',
        'gemini-1.5-pro',
        'gemini-1.5-flash',
        'gemini-pro'
      ]
    });
  } catch (error) {
    console.error('Error checking API key:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to check API key',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: TestModelRequest | null = null;
  
  try {
    body = await request.json();
    
    if (!body) {
      return NextResponse.json({
        success: false,
        error: 'Request body is required'
      }, { status: 400 });
    }
    
    const { modelName, testPrompt } = body;
    
    if (!process.env.GOOGLE_API_KEY) {
      return NextResponse.json({
        success: false,
        error: 'Google API key not found in environment variables'
      }, { status: 400 });
    }

    if (!modelName) {
      return NextResponse.json({
        success: false,
        error: 'Model name is required'
      }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = genAI.getGenerativeModel({ model: modelName });
    
    const prompt = testPrompt || 'Hello, can you respond with a simple greeting?';
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return NextResponse.json({
      success: true,
      data: {
        modelName,
        response: text,
        prompt: prompt
      }
    });
  } catch (error) {
    console.error('Error testing model:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to test model',
      details: error instanceof Error ? error.message : 'Unknown error',
      modelName: body?.modelName
    }, { status: 500 });
  }
}
