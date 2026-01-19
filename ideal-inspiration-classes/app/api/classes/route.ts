import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const { name, sessionId } = await request.json();
  const newClass = await prisma.class.create({
    data: { name, sessionId },
  });
  return NextResponse.json(newClass);
}
