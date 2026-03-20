import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, name, email } = body;

        if (!id) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        const { data: updatedUser, error } = await supabase
            .from('user')
            .update({ name, email })
            .eq('id', Number(id))
            .select()
            .single();

        if (error) throw error;

        const { password: _, ...userWithoutPassword } = updatedUser;
        return NextResponse.json({
            ...userWithoutPassword,
            role: userWithoutPassword.role.toLowerCase()
        });
    } catch (error) {
        console.error('Profile update error:', error);
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }
}
