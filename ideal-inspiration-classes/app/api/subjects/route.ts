import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const { name, fullMarks, classId } = await request.json();
  const subject = await prisma.subject.create({
    data: { 
      name, 
      fullMarks: parseFloat(fullMarks), 
      classId 
    },
  });
  return NextResponse.json(subject);
}
