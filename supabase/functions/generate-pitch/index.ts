const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const openAIErrorMessage = (status: number) => {
  if (status === 401) return "OpenAI rejected the configured API key. Update OPENAI_API_KEY and try again.";
  if (status === 404) return "The configured OpenAI model is not available to this API project.";
  if (status === 429) return "OpenAI has no available API quota or is rate-limiting requests. Check billing and usage limits.";
  return "OpenAI could not generate a pitch right now. Please try again shortly.";
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      return Response.json(
        { error: "OpenAI is not configured yet." },
        { status: 503, headers: corsHeaders },
      );
    }

    const { pitchData, profile } = await req.json();
    if (!pitchData?.brandName || !pitchData?.tone) {
      return Response.json(
        { error: "Brand name and tone are required." },
        { status: 400, headers: corsHeaders },
      );
    }

    const creatorInfo = profile
      ? [
          `Name: ${[profile.first_name, profile.last_name].filter(Boolean).join(" ")}`,
          `Niche: ${profile.niche}`,
          `Audience: ${profile.audience_description || "Not specified"}`,
          `Location: ${profile.location || "Not specified"}`,
          `Social links: ${[profile.instagram, profile.tiktok, profile.youtube, profile.twitter, profile.website]
            .filter(Boolean)
            .join(", ") || "Not specified"}`,
        ].join("\n")
      : "No profile set up yet. Use generic creator information.";

    const prompt = `You are an expert influencer-marketing assistant. Create a concise, personalized brand outreach email for a content creator.

Creator:
${creatorInfo}

Brand:
Name: ${pitchData.brandName}
Campaign idea: ${pitchData.campaignIdea || "Suggest a creative collaboration idea"}
Tone: ${pitchData.tone}

Requirements:
- Keep the body under 200 words.
- Make it personal, specific, and professional. When creator information is available, ground the pitch in the creator's actual niche, audience, and content style; use their first name naturally where it improves the email.
- Do not use generic placeholders such as "[Creator Name]" or invent creator details that were not provided.
- Include a clear collaboration proposal.
- Do not include unsubscribe language.
- Do not include a sign-off, name, or signature; the application appends that separately.`;

    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-5-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "brand_pitch",
            strict: true,
            schema: {
              type: "object",
              properties: { subject: { type: "string" }, body: { type: "string" } },
              required: ["subject", "body"],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    if (!openaiResponse.ok) {
      const detail = await openaiResponse.json().catch(() => ({}));
      console.error("OpenAI request failed", {
        status: openaiResponse.status,
        type: detail?.error?.type,
        code: detail?.error?.code,
      });
      return Response.json(
        { error: openAIErrorMessage(openaiResponse.status) },
        { status: 502, headers: corsHeaders },
      );
    }

    const completion = await openaiResponse.json();
    const content = completion.choices?.[0]?.message?.content;
    const pitch = typeof content === "string" ? JSON.parse(content) : content;
    if (!pitch?.subject || !pitch?.body) throw new Error("The AI response was incomplete.");

    return Response.json(pitch, {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: error.message || "Unable to generate a pitch." },
      { status: 500, headers: corsHeaders },
    );
  }
});
