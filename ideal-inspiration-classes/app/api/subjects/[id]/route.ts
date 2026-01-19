import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.subject.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { name, fullMarks } = await request.json();
  const updated = await prisma.subject.update({
    where: { id },
    data: { name, fullMarks: parseFloat(fullMarks) },
  });
  return NextResponse.json(updated);
}
