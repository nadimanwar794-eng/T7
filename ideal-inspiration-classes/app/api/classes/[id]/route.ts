import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const classData = await prisma.class.findUnique({
    where: { id },
    include: {
      subjects: { orderBy: { name: 'asc' } },
      students: {
        include: { marks: true },
        orderBy: { name: 'asc' },
      },
    },
  });
  return NextResponse.json(classData);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.class.delete({
    where: { id },
  });
  return NextResponse.json({ success: true });
}
