import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  // Try user-scoped first; fall back to legacy records (anonymous or no owner)
  let profiles = await base44.entities.CreatorProfile.filter({ created_by: user.email });
  if (!profiles?.length) {
    const all = await base44.asServiceRole.entities.CreatorProfile.list();
    profiles = all?.filter(p => !p.created_by || p.created_by === 'anonymous' || p.created_by === user.email) || [];
  }
  return Response.json({ profile: profiles?.[0] || null });
});