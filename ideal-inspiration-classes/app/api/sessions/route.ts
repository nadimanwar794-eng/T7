import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const sessions = await prisma.session.findMany({
    include: { classes: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const { name } = await request.json();
  const session = await prisma.session.create({
    data: { name },
  });
  return NextResponse.json(session);
}
