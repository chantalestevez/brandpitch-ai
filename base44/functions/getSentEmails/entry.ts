import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  // Use service role to fetch all, then filter by user email
  const all = await base44.asServiceRole.entities.SentEmail.list('-created_date', 200);

  const emails = all.filter(e =>
    e.created_by === user.email ||
    e.created_by?.startsWith('service+') ||
    e.data?.created_by === user.email
  );

  return Response.json({ emails });
});