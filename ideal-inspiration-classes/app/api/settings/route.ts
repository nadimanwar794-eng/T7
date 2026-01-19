import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  let settings = await prisma.globalSettings.findFirst();
  if (!settings) {
    settings = await prisma.globalSettings.create({
      data: {
        appName: 'IDEAL INSPIRATION CLASSES',
        directorName: 'Since 2014 Director Ehsan Sir',
      },
    });
  }
  return NextResponse.json(settings);
}

export async function POST(request: Request) {
  const data = await request.json();
  const first = await prisma.globalSettings.findFirst();
  
  if (first) {
    const updated = await prisma.globalSettings.update({
      where: { id: first.id },
      data,
    });
    return NextResponse.json(updated);
  } else {
    const created = await prisma.globalSettings.create({ data });
    return NextResponse.json(created);
  }
}
