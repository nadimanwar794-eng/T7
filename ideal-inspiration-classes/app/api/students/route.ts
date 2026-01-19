import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const { name, rollNo, classId } = await request.json();
  const student = await prisma.student.create({
    data: { name, rollNo, classId },
  });
  return NextResponse.json(student);
}
