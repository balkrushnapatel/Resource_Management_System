import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    try {
        const { data: bookings, error } = await supabase
            .from('booking')
            .select(`
                id,
                starttime,
                endtime,
                status,
                user ( name ),
                resource ( name )
            `)
            .order('starttime', { ascending: false });

        if (error) throw error;

        const formattedBookings = (bookings ?? []).map((b: any) => ({
            id: b.id,
            resourceName: b.resource?.name ?? 'Unknown',
            user: b.user?.name ?? 'Unknown',
            date: b.starttime,
            startTime: new Date(b.starttime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            endTime: new Date(b.endtime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: b.status.charAt(0) + b.status.slice(1).toLowerCase()
        }));

        return NextResponse.json(formattedBookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return NextResponse.json({ error: `Internal Server Error: ${error instanceof Error ? error.message : String(error)}` }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { resourceId, userId, date, startTime, endTime, purpose } = body;

        if (!resourceId || !userId) {
            return NextResponse.json({ error: 'Missing Resource or User ID' }, { status: 400 });
        }

        const start = new Date(`${date}T${startTime}`).toISOString();
        const end = new Date(`${date}T${endTime}`).toISOString();

        const { data: booking, error } = await supabase
            .from('booking')
            .insert([{
                resourceid: Number(resourceId),
                userid: Number(userId),
                starttime: start,
                endtime: end,
                purpose: purpose || '',
                status: 'PENDING'
            }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json(booking);
    } catch (e) {
        console.error('Booking creation error:', e);
        return NextResponse.json({ error: `Failed: ${e instanceof Error ? e.message : String(e)}` }, { status: 500 });
    }
}
