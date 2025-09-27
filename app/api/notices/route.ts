import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase();
    const notices = await db.collection('notices').find({}).sort({ createdAt: -1 }).toArray();
    
    // Convert MongoDB ObjectIds to strings
    const formattedNotices = notices.map(notice => ({
      id: notice._id.toString(),
      title: notice.title,
      body: notice.body,
      createdAt: notice.createdAt,
      updatedAt: notice.updatedAt
    }));

    return NextResponse.json(formattedNotices);
  } catch (error) {
    console.error('Error fetching notices:', error);
    return NextResponse.json({ error: 'Failed to fetch notices' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const requestBody = await request.json();
    const { title, body: content } = requestBody;
    
    if (!title || !content) {
      return NextResponse.json({ error: 'Title and body are required' }, { status: 400 });
    }
    
    const db = await getDatabase();
    
    const result = await db.collection('notices').insertOne({
      title,
      body: content,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return NextResponse.json({ 
      id: result.insertedId.toString(),
      message: 'Notice created successfully' 
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating notice:', error);
    return NextResponse.json({ error: 'Failed to create notice' }, { status: 500 });
  }
}
