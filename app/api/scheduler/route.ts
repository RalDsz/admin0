import { NextRequest, NextResponse } from 'next/server';
import { schedulerService } from '@/lib/scheduler';

export async function GET(request: NextRequest) {
  try {
    const status = schedulerService.getStatus();
    return NextResponse.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error getting scheduler status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get scheduler status' }, 
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    switch (body.action) {
      case 'start':
        schedulerService.start();
        return NextResponse.json({ 
          success: true, 
          message: 'Scheduler started successfully' 
        });
        
      case 'stop':
        schedulerService.stop();
        return NextResponse.json({ 
          success: true, 
          message: 'Scheduler stopped successfully' 
        });
        
      case 'run-now':
        await schedulerService.runAnalysisNow();
        return NextResponse.json({ 
          success: true, 
          message: 'Analysis completed successfully' 
        });
        
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action. Use: start, stop, or run-now' }, 
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error in scheduler API:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to execute scheduler action' }, 
      { status: 500 }
    );
  }
}
