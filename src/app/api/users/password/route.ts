import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, currentPassword, newPassword } = body;

        if (!id || !currentPassword || !newPassword) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const { data: user, error: fetchError } = await supabase
            .from('user')
            .select('id, password')
            .eq('id', Number(id))
            .single();

        if (fetchError || !user || user.password !== currentPassword) {
            return NextResponse.json({ error: 'Incorrect current password' }, { status: 401 });
        }

        const { error: updateError } = await supabase
            .from('user')
            .update({ password: newPassword })
            .eq('id', Number(id));

        if (updateError) throw updateError;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Password update error:', error);
        return NextResponse.json({ error: 'Failed to update password' }, { status: 500 });
    }
}
