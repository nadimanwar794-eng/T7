import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signSession } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    let isValid = false;
    let userRole = 'admin';

    // Check Master Admin
    if (email === 'Nadimanwar794@gmail.com' && password === 'NSTA') {
      isValid = true;
      userRole = 'master_admin';
    } else {
      // Check DB Admins
      const admin = await prisma.admin.findUnique({
        where: { email },
      });
      
      // Plain text comparison for now as implied by simple requirements, 
      // but in production, use bcrypt/argon2.
      if (admin && admin.password === password) {
        isValid = true;
      }
    }

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Create Session
    const token = await signSession({ email, role: userRole });
    
    const cookieStore = await cookies();
    cookieStore.set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
