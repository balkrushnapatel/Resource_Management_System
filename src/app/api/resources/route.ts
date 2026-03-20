import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    try {
        const { data: resources, error } = await supabase
            .from('resource')
            .select('*');

        if (error) throw error;
        return NextResponse.json(resources ?? []);
    } catch (error) {
        console.error('Error fetching resources:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const { data: resource, error } = await supabase
            .from('resource')
            .insert([{
                name: body.name,
                type: body.type,
                building: body.building,
                floor: Number(body.floor),
                capacity: Number(body.capacity),
                status: 'AVAILABLE',
                description: body.description || ''
            }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json(resource);
    } catch (error) {
        console.error('Error creating resource:', error);
        return NextResponse.json({ error: 'Error creating resource' }, { status: 500 });
    }
}
