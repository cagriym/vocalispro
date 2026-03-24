import { NextResponse } from 'next/server';

// Statik kullanıcı listesi (Daha sonra constants.ts'e taşınabilir)
const USERS = [
  { id: '1', username: 'murat', password: '123', displayName: 'Murat Aksoy' },
  { id: '2', username: 'selin', password: '123', displayName: 'Selin Demir' },
  { id: '3', username: 'caner', password: '123', displayName: 'Caner Yıldız' },
  { id: '4', username: 'buse', password: '123', displayName: 'Buse Yılmaz' },
];

export async function POST(request: Request) {
  const { username, password } = await request.json();

  const user = USERS.find(u => u.username === username && u.password === password);

  if (user) {
    const response = NextResponse.json({ 
      success: true, 
      user: { id: user.id, username: user.username, displayName: user.displayName } 
    });

    // Basit bir session cookie'si oluştur (MVP için yeterli)
    response.cookies.set('vocalis_session', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 1 gün
    });

    return response;
  }

  return NextResponse.json({ success: false, message: 'Hatalı kullanıcı adı veya şifre' }, { status: 401 });
}
