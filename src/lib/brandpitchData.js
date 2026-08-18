import { supabase } from "@/lib/supabaseClient";

const mapRecord = (record) => record && ({ ...record, created_date: record.created_at, updated_date: record.updated_at });

async function hydrateAttachments(attachments) {
  if (!Array.isArray(attachments)) return attachments || [];

  return Promise.all(attachments.map(async (attachment) => {
    if (!attachment?.path || attachment.url) return attachment;
    try {
      const url = await resolveAttachmentUrl(attachment);
      return url ? { ...attachment, url } : attachment;
    } catch {
      // A missing file must not prevent the rest of a user's records from loading.
      return attachment;
    }
  }));
}

async function hydrateRecord(record) {
  if (!record) return record;
  return mapRecord({ ...record, attachments: await hydrateAttachments(record.attachments) });
}

function persistableAttachments(attachments) {
  if (!Array.isArray(attachments)) return attachments;
  return attachments.map((attachment) => {
    // Signed URLs are display-only and expire; retain only the private storage path.
    if (attachment?.path && attachment.url) {
      const { url, ...persistable } = attachment;
      return persistable;
    }
    return attachment;
  });
}

function persistableValues(values) {
  return { ...values, attachments: persistableAttachments(values.attachments) };
}

async function currentUserId() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!user) throw new Error("Please sign in to continue.");
  return user.id;
}

async function list(table) {
  const { data, error } = await supabase.from(table).select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return Promise.all(data.map(hydrateRecord));
}

async function update(table, id, values) {
  const { data, error } = await supabase.from(table).update({ ...persistableValues(values), updated_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) throw error;
  return hydrateRecord(data);
}

async function remove(table, id) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export const creatorProfiles = {
  async get() {
    const user_id = await currentUserId();
    const { data, error } = await supabase
      .from("creator_profiles")
      .select("*")
      .eq("user_id", user_id)
      .eq("is_primary", true)
      .maybeSingle();
    if (error) throw error;
    return mapRecord(data);
  },
  async save(values, id) {
    if (id) return update("creator_profiles", id, values);
    const user_id = await currentUserId();
    const { data, error } = await supabase.from("creator_profiles").insert({ ...values, user_id, is_primary: true }).select().single();
    if (error) throw error;
    return mapRecord(data);
  },
};

export const templates = {
  list: () => list("email_templates"),
  async create(values) {
    const user_id = await currentUserId();
    const { data, error } = await supabase.from("email_templates").insert({ ...persistableValues(values), user_id }).select().single();
    if (error) throw error;
    return hydrateRecord(data);
  },
  update: (id, values) => update("email_templates", id, values),
  delete: (id) => remove("email_templates", id),
};

export const savedEmails = {
  list: () => list("saved_emails"),
  async create(values) {
    const user_id = await currentUserId();
    const { data, error } = await supabase.from("saved_emails").insert({ ...persistableValues(values), user_id }).select().single();
    if (error) throw error;
    return hydrateRecord(data);
  },
  update: (id, values) => update("saved_emails", id, values),
  delete: (id) => remove("saved_emails", id),
};

export const sentEmails = {
  list: () => list("sent_emails"),
  update: (id, values) => update("sent_emails", id, values),
  delete: (id) => remove("sent_emails", id),
};

export const inboxReplies = {
  async list() {
    const { data, error } = await supabase
      .from("inbox_replies")
      .select("*, sent_email:sent_emails(id, brand_name, recipient_email, email_subject, email_body, created_at)")
      .order("received_at", { ascending: false });
    if (error) throw error;
    return data.map(mapRecord);
  },
  update: (id, values) => update("inbox_replies", id, values),
  async sync() {
    const { data, error } = await supabase.functions.invoke("sync-gmail-replies", { body: {} });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  },
};

export async function uploadAttachment(file) {
  const userId = await currentUserId();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("attachments").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return { name: file.name, size: file.size, path, type: file.type };
}

export async function resolveAttachmentUrl(attachment, { download = false } = {}) {
  if (attachment.url && !download) return attachment.url;
  if (!attachment.path) return "";
  const { data, error } = await supabase.storage
    .from("attachments")
    .createSignedUrl(attachment.path, 60 * 60, download ? { download: true } : undefined);
  if (error) throw error;
  return data.signedUrl;
}
