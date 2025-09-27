import { NextRequest, NextResponse } from 'next/server';
import { forumAnalysisService } from '@/lib/ai-analysis';

export async function GET(request: NextRequest) {
  try {
    const analysis = await forumAnalysisService.analyzeForumContent();
    
    return NextResponse.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Error in forum analysis API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to analyze forum content',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (body.action === 'clear-cache') {
      forumAnalysisService.clearCache();
      return NextResponse.json({ 
        success: true, 
        message: 'Cache cleared successfully' 
      });
    }
    
    if (body.action === 'cache-status') {
      const status = forumAnalysisService.getCacheStatus();
      return NextResponse.json({ 
        success: true, 
        data: status 
      });
    }
    
    return NextResponse.json(
      { success: false, error: 'Invalid action' }, 
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in forum analysis POST API:', error);
    return NextResponse.json(
      { success: false, error: 'Invalid request' }, 
      { status: 400 }
    );
  }
}
