import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        const { data: task, error } = await supabase
            .from('maintenancetask')
            .select(`
                *,
                resource ( name, type, building )
            `)
            .eq('id', id)
            .single();

        if (error || !task) {
            return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        }

        const formattedTask = {
            id: task.id,
            resourceName: task.resource?.name || 'Unknown Resource',
            resourceType: task.resource?.type,
            building: task.resource?.building,
            description: task.description,
            date: task.scheduleddate ?? task.createdat,
            status: task.status.charAt(0) + task.status.slice(1).toLowerCase().replace('_', ' '),
            priority: task.priority.charAt(0) + task.priority.slice(1).toLowerCase(),
            assignedTo: task.assignedto
        };

        return NextResponse.json(formattedTask);
    } catch (error) {
        console.error('Error fetching maintenance task:', error);
        return NextResponse.json({ error: 'Failed to fetch task' }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);
        const { status } = await request.json();

        const { data: updatedTask, error: updateError } = await supabase
            .from('maintenancetask')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (updateError) throw updateError;

        if (status === 'COMPLETED' && updatedTask?.resourceid) {
            const { error: resourceError } = await supabase
                .from('resource')
                .update({ status: 'AVAILABLE' })
                .eq('id', updatedTask.resourceid);

            if (resourceError) throw resourceError;
        }

        return NextResponse.json(updatedTask);
    } catch (error) {
        console.error('Error updating maintenance task:', error);
        return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
    }
}
