import { NextResponse } from 'next/server'
import { db } from '@/lib/firebase'
import { collection, query, where, getDocs } from 'firebase/firestore'

export async function POST(request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 })
    }

    // Check admins collection in Firestore
    const q = query(collection(db, 'admins'), where('email', '==', email.toLowerCase().trim()))
    const snap = await getDocs(q)

    if (snap.empty) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const adminDoc = snap.docs[0]
    const adminData = adminDoc.data()

    // Plain password check (passwords stored as-is in Firestore)
    if (adminData.password !== password) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    return NextResponse.json({
      success: true,
      email: adminData.email,
      name: adminData.name || 'Admin',
      id: adminDoc.id,
    })
  } catch (err) {
    console.error('Admin login error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
