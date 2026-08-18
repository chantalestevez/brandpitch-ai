import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await req.json();
  if (!id) return Response.json({ error: 'Missing id' }, { status: 400 });

  // Verify the record belongs to this user before deleting
  const all = await base44.asServiceRole.entities.SentEmail.list('-created_date', 200);
  const record = all.find(e => e.id === id);

  if (!record) return Response.json({ error: 'Not found' }, { status: 404 });

  const isOwner = record.created_by === user.email ||
    record.created_by?.startsWith('service+') ||
    record.data?.created_by === user.email;

  if (!isOwner) return Response.json({ error: 'Forbidden' }, { status: 403 });

  await base44.asServiceRole.entities.SentEmail.delete(id);
  return Response.json({ success: true });
});