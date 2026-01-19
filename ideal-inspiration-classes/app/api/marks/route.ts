import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const { studentId, subjectId, obtained } = await request.json();
  
  const mark = await prisma.mark.upsert({
    where: {
      studentId_subjectId: {
        studentId,
        subjectId,
      },
    },
    update: { obtained: parseFloat(obtained) },
    create: {
      studentId,
      subjectId,
      obtained: parseFloat(obtained),
    },
  });
  
  return NextResponse.json(mark);
}
