import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase();
    const therapists = await db.collection('therapists').find({}).toArray();
    
    // Convert MongoDB ObjectIds to strings
    const formattedTherapists = therapists.map(therapist => ({
      id: therapist._id.toString(),
      name: therapist.name,
      profilePicture: therapist.profilePicture,
      speciality: therapist.speciality,
      availableSlots: therapist.availableSlots
    }));

    return NextResponse.json(formattedTherapists);
  } catch (error) {
    console.error('Error fetching therapists:', error);
    return NextResponse.json({ error: 'Failed to fetch therapists' }, { status: 500 });
  }
}
