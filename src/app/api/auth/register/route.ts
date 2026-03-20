import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, password, role } = body;

        // Check if user already exists
        const { data: existingUser } = await supabase
            .from('user')
            .select('id')
            .eq('email', email)
            .single();

        if (existingUser) {
            return NextResponse.json({ error: 'User already exists' }, { status: 400 });
        }

        // Create user
        const { data: user, error } = await supabase
            .from('user')
            .insert([{ name, email, password, role: role?.toUpperCase() || 'USER' }])
            .select()
            .single();

        if (error) {
            console.error('Register error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const { password: _, ...userWithoutPassword } = user;
        return NextResponse.json(userWithoutPassword);
    } catch (error) {
        console.error('Register error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
