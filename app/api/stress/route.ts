import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { forumAnalysisService } from '@/lib/ai-analysis';

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase();
    
    // First try to get the latest forum-based analysis
    try {
      const forumAnalysis = await forumAnalysisService.analyzeForumContent();
      
      // Store the analysis in the database for historical tracking
      await db.collection('stress_scores').insertOne({
        score: forumAnalysis.overallScore,
        stressScore: forumAnalysis.stressScore,
        anxietyScore: forumAnalysis.anxietyScore,
        depressionScore: forumAnalysis.depressionScore,
        analysis: forumAnalysis.analysis,
        postCount: forumAnalysis.postCount,
        commentCount: forumAnalysis.commentCount,
        timestamp: new Date(),
        source: 'forum_analysis',
        createdAt: new Date()
      });
      
      return NextResponse.json({
        score: forumAnalysis.overallScore,
        stressScore: forumAnalysis.stressScore,
        anxietyScore: forumAnalysis.anxietyScore,
        depressionScore: forumAnalysis.depressionScore,
        analysis: forumAnalysis.analysis,
        postCount: forumAnalysis.postCount,
        commentCount: forumAnalysis.commentCount,
        timestamp: forumAnalysis.timestamp,
        source: 'forum_analysis'
      });
    } catch (forumError) {
      console.warn('Forum analysis failed, falling back to database:', forumError);
      
      // Fallback to existing database stress scores
      const stressData = await db.collection('stress_scores').findOne(
        {},
        { sort: { timestamp: -1 } }
      );
      
      if (!stressData) {
        return NextResponse.json({
          score: 50,
          timestamp: new Date().toISOString(),
          source: 'default'
        });
      }

      return NextResponse.json({
        score: stressData.score || 50,
        timestamp: stressData.timestamp || new Date().toISOString(),
        source: 'database'
      });
    }
  } catch (error) {
    console.error('Error fetching stress data:', error);
    return NextResponse.json({ error: 'Failed to fetch stress data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = await getDatabase();
    
    const result = await db.collection('stress_scores').insertOne({
      score: body.score,
      timestamp: new Date(),
      createdAt: new Date(),
      source: 'manual'
    });

    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error('Error creating stress score:', error);
    return NextResponse.json({ error: 'Failed to create stress score' }, { status: 500 });
  }
}
