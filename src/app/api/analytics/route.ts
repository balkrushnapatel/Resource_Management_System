import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    try {
        const { count: resourceCount } = await supabase
            .from('resource')
            .select('*', { count: 'exact', head: true });

        const { count: activeBookings } = await supabase
            .from('booking')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'APPROVED');

        const { count: pendingMaintenance } = await supabase
            .from('maintenancetask')
            .select('*', { count: 'exact', head: true })
            .in('status', ['PENDING', 'SCHEDULED', 'IN_PROGRESS']);

        const { data: resources, error: resError } = await supabase
            .from('resource')
            .select('id, type, status');

        if (resError) throw resError;

        const usageByType: Record<string, { total: number; occupied: number }> = {};
        (resources ?? []).forEach((res: any) => {
            if (!usageByType[res.type]) usageByType[res.type] = { total: 0, occupied: 0 };
            usageByType[res.type].total++;
            if (res.status === 'OCCUPIED') usageByType[res.type].occupied++;
        });

        const formattedUsage = Object.entries(usageByType).map(([name, stats]) => ({
            name,
            percentage: Math.round((stats.occupied / stats.total) * 100) || 0
        }));

        const { data: recentBookings, error: bookingError } = await supabase
            .from('booking')
            .select(`
                createdat,
                user ( name ),
                resource ( name )
            `)
            .order('createdat', { ascending: false })
            .limit(5);

        if (bookingError) throw bookingError;

        const recentActivity = (recentBookings ?? []).map((b: any) => ({
            time: new Date(b.createdat).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            user: b.user?.name || 'Unknown',
            resource: b.resource?.name || 'Unknown',
            action: 'created a booking'
        }));

        const totalResources = resourceCount ?? 0;
        const occupiedCount = (resources ?? []).filter((r: any) => r.status === 'OCCUPIED').length;

        return NextResponse.json({
            stats: {
                resourceCount: totalResources,
                activeBookings: activeBookings ?? 0,
                pendingMaintenance: pendingMaintenance ?? 0,
                utilization: totalResources > 0 ? Math.round((occupiedCount / totalResources) * 100) : 0
            },
            usageByType: formattedUsage,
            recentActivity
        });
    } catch (error) {
        console.error('Analytics Fetch Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
