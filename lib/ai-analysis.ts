import { GoogleGenerativeAI } from '@google/generative-ai';
import { getDatabase } from './mongodb';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

export interface ForumPost {
  _id: string;
  title: string;
  body: string;
  author: string;
  createdAt: string;
  score?: number;
}

export interface ForumComment {
  _id: string;
  postId: string;
  body: string;
  author: string;
  createdAt: string;
}

export interface StressAnalysisResult {
  stressScore: number;
  anxietyScore: number;
  depressionScore: number;
  overallScore: number;
  analysis: string;
  timestamp: string;
  postCount: number;
  commentCount: number;
}

export interface CachedAnalysis {
  result: StressAnalysisResult;
  lastUpdated: string;
  expiresAt: string;
}

interface MongoDocument {
  _id: { toString(): string };
  title?: string;
  body?: string;
  author?: string;
  createdAt?: string;
  score?: number;
  postId?: string;
}

class ForumAnalysisService {
  private cache: Map<string, CachedAnalysis> = new Map();
  private readonly CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hour

  async analyzeForumContent(): Promise<StressAnalysisResult> {
    const cacheKey = 'forum_analysis';
    const cached = this.cache.get(cacheKey);
    
    // Check if we have valid cached data
    if (cached && new Date(cached.expiresAt) > new Date()) {
      console.log('Returning cached forum analysis');
      return cached.result;
    }

    try {
      console.log('Fetching fresh forum data for analysis...');
      
      // Fetch posts and comments from MongoDB
      const { posts, comments } = await this.fetchForumData();
      
      if (posts.length === 0 && comments.length === 0) {
        console.log('No forum data found, returning default scores');
        return this.getDefaultAnalysis();
      }

      // Analyze with Gemini AI
      const analysis = await this.performAIAnalysis(posts, comments);
      
      // Cache the result
      const result: StressAnalysisResult = {
        ...analysis,
        postCount: posts.length,
        commentCount: comments.length,
        timestamp: new Date().toISOString()
      };

      this.cache.set(cacheKey, {
        result,
        lastUpdated: new Date().toISOString(),
        expiresAt: new Date(Date.now() + this.CACHE_DURATION_MS).toISOString()
      });

      console.log('Forum analysis completed and cached');
      return result;

    } catch (error) {
      console.error('Error analyzing forum content:', error);
      
      // Return cached data if available, otherwise default
      if (cached) {
        console.log('Using stale cached data due to error');
        return cached.result;
      }
      
      return this.getDefaultAnalysis();
    }
  }

  private async fetchForumData(): Promise<{ posts: ForumPost[], comments: ForumComment[] }> {
    const db = await getDatabase();
    
    // Get posts from the last 24 hours to focus on recent content
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const [postsRaw, commentsRaw] = await Promise.all([
      db.collection('posts').find({
        createdAt: { $gte: oneDayAgo.toISOString() }
      }).limit(50).toArray(),
      db.collection('comments').find({
        createdAt: { $gte: oneDayAgo.toISOString() }
      }).limit(100).toArray()
    ]);

    // Convert MongoDB documents to our interfaces
    const posts: ForumPost[] = (postsRaw as MongoDocument[]).map((doc) => ({
      _id: doc._id.toString(),
      title: doc.title || '',
      body: doc.body || '',
      author: doc.author || '',
      createdAt: doc.createdAt || '',
      score: doc.score
    }));

    const comments: ForumComment[] = (commentsRaw as MongoDocument[]).map((doc) => ({
      _id: doc._id.toString(),
      postId: doc.postId || '',
      body: doc.body || '',
      author: doc.author || '',
      createdAt: doc.createdAt || ''
    }));

    return { posts, comments };
  }

  private async performAIAnalysis(posts: ForumPost[], comments: ForumComment[]): Promise<Omit<StressAnalysisResult, 'postCount' | 'commentCount' | 'timestamp'>> {
    // Try different model names that might be available
    const modelNames = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'];
    let model;
    let lastError;

    for (const modelName of modelNames) {
      try {
        model = genAI.getGenerativeModel({ model: modelName });
        console.log(`Trying model: ${modelName}`);
        break;
      } catch (error) {
        console.log(`Model ${modelName} not available, trying next...`);
        lastError = error;
        continue;
      }
    }

    if (!model) {
      throw new Error(`No available Gemini models found. Last error: ${lastError}`);
    }

    // Prepare content for analysis
    const content = this.prepareContentForAnalysis(posts, comments);
    
    const prompt = `
Analyze the following forum posts and comments for mental health indicators. Provide scores from 0-100 for:

1. Stress level (0 = no stress indicators, 100 = severe stress)
2. Anxiety level (0 = no anxiety indicators, 100 = severe anxiety) 
3. Depression level (0 = no depression indicators, 100 = severe depression)

Consider factors like:
- Language patterns indicating distress
- Emotional tone and sentiment
- Mentions of mental health struggles
- Crisis language or concerning statements
- Overall community mental health climate

Respond in JSON format with this exact structure:
{
  "stressScore": number,
  "anxietyScore": number, 
  "depressionScore": number,
  "overallScore": number,
  "analysis": "Brief explanation of findings"
}

Forum Content:
${content}
`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Clean the JSON response
      const cleanedText = this.cleanJSON(text);
      
      // Parse JSON response
      const analysis = JSON.parse(cleanedText);
      
      // Validate and sanitize scores
      return {
        stressScore: Math.max(0, Math.min(100, analysis.stressScore || 0)),
        anxietyScore: Math.max(0, Math.min(100, analysis.anxietyScore || 0)),
        depressionScore: Math.max(0, Math.min(100, analysis.depressionScore || 0)),
        overallScore: Math.max(0, Math.min(100, analysis.overallScore || 0)),
        analysis: analysis.analysis || 'Analysis completed'
      };
    } catch (error) {
      console.error('Error in AI analysis:', error);
      throw new Error('Failed to analyze content with AI');
    }
  }

  private cleanJSON(text: string): string {
    return text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
  }

  private prepareContentForAnalysis(posts: ForumPost[], comments: ForumComment[]): string {
    const postContent = posts.map(post => 
      `POST by ${post.author}: "${post.title}" - ${post.body}`
    ).join('\n\n');
    
    const commentContent = comments.map(comment => 
      `COMMENT by ${comment.author}: ${comment.body}`
    ).join('\n\n');
    
    return `POSTS:\n${postContent}\n\nCOMMENTS:\n${commentContent}`;
  }

  private getDefaultAnalysis(): StressAnalysisResult {
    return {
      stressScore: 50,
      anxietyScore: 50,
      depressionScore: 50,
      overallScore: 50,
      analysis: 'No recent forum data available for analysis',
      timestamp: new Date().toISOString(),
      postCount: 0,
      commentCount: 0
    };
  }

  // Method to clear cache (useful for testing or manual refresh)
  clearCache(): void {
    this.cache.clear();
    console.log('Forum analysis cache cleared');
  }

  // Method to get cache status
  getCacheStatus(): { hasCache: boolean; expiresAt?: string; lastUpdated?: string } {
    const cached = this.cache.get('forum_analysis');
    return {
      hasCache: !!cached,
      expiresAt: cached?.expiresAt,
      lastUpdated: cached?.lastUpdated
    };
  }
}

// Export singleton instance
export const forumAnalysisService = new ForumAnalysisService();
