import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    try {
        const { data: tasks, error } = await supabase
            .from('maintenancetask')
            .select(`
                id,
                description,
                priority,
                status,
                scheduleddate,
                createdat,
                assignedto,
                resource ( name )
            `)
            .order('createdat', { ascending: false });

        if (error) throw error;

        const formattedTasks = (tasks ?? []).map((task: any) => ({
            id: task.id,
            resourceName: task.resource?.name || 'Unknown Resource',
            type: task.description,
            date: task.scheduleddate ?? task.createdat,
            status: task.status.charAt(0) + task.status.slice(1).toLowerCase().replace('_', ' '),
            priority: task.priority.charAt(0) + task.priority.slice(1).toLowerCase(),
            assignedTo: task.assignedto
        }));

        return NextResponse.json(formattedTasks);
    } catch (error) {
        console.error('Error fetching maintenance tasks:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (!body.resourceId || !body.description) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const resourceId = Number(body.resourceId);

        const { data: task, error: taskError } = await supabase
            .from('maintenancetask')
            .insert([{
                resourceid: resourceId,
                description: body.description,
                priority: body.priority?.toUpperCase() || 'MEDIUM',
                status: 'SCHEDULED',
                scheduleddate: body.date ? new Date(body.date).toISOString() : new Date().toISOString(),
                assignedto: body.assignedTo
            }])
            .select()
            .single();

        if (taskError) throw taskError;

        const { error: resourceError } = await supabase
            .from('resource')
            .update({ status: 'MAINTENANCE' })
            .eq('id', resourceId);

        if (resourceError) throw resourceError;

        return NextResponse.json(task);
    } catch (error) {
        console.error('Error creating maintenance task:', error);
        return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }
}
