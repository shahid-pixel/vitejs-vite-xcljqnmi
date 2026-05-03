import { useState } from "react";

const PLATFORMS = [
  { id: "google", label: "Google Ads", color: "#4285F4" },
  { id: "meta", label: "Meta Ads", color: "#0866FF" },
  { id: "linkedin", label: "LinkedIn Ads", color: "#0A66C2" },
  { id: "instagram", label: "Instagram Ads", color: "#E1306C" },
];

const TONES = ["Professional", "Urgent", "Friendly", "Bold", "Luxury", "Trust-building"];
const GOALS = ["Lead Generation", "Brand Awareness", "Product Sales", "Website Traffic"];

export default function App() {
  const [form, setForm] = useState({ product: "", audience: "", usp: "", platform: "google", tone: "Professional", goal: "Lead Generation" });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");

  const handleChange = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const generate = async () => {
    if (!form.product || !form.audience || !form.usp || !apiKey) return;
    setLoading(true);
    setResult(null);
    const prompt = `You are an expert ad copywriter. Generate high-converting ad copy.
Product: ${form.product}
Audience: ${form.audience}
USP: ${form.usp}
Platform: ${form.platform}
Tone: ${form.tone}
Goal: ${form.goal}

Respond ONLY in this JSON format:
{"copies":[{"variant":"Variant A","elements":[{"label":"Headline","content":"text here","charCount":25}],"tip":"optimization tip"},{"variant":"Variant B","elements":[{"label":"Headline","content":"text here","charCount":25}],"tip":"optimization tip"},{"variant":"Variant C","elements":[{"label":"Headline","content":"text here","charCount":25}],"tip":"optimization tip"}]}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "";
      setResult(JSON.parse(text.replace(/```json|```/g, "").trim()));
    } catch (e) {
      setResult({ error: "Failed. Check API key and try again." });
    }
    setLoading(false);
  };

  const copy = (text: string, id: string) => { navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(null), 2000); };
  const selectedPlatform = PLATFORMS.find((p) => p.id === form.platform);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", color: "#E8E8F0", fontFamily: "'Courier New', monospace", padding: "0" }}>
      <div style={{ borderBottom: "1px solid #1E1E2E", padding: "20px 32px", display: "flex", alignItems: "center", gap: "12px", background: "#0D0D15" }}>
        <div style={{ width: "36px", height: "36px", background: "linear-gradient(135deg, #7C3AED, #2563EB)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>⚡</div>
        <div>
          <div style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "2px" }}>ADCOPY.AI</div>
          <div style={{ fontSize: "10px", color: "#555", letterSpacing: "1px" }}>POWERED BY CLAUDE</div>
        </div>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 24px" }}>

        {/* API Key */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#555", display: "block", marginBottom: "8px" }}>CLAUDE API KEY</label>
          <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-ant-..." style={{ width: "100%", padding: "12px 14px", background: "#0D0D15", border: "1px solid #1E1E2E", borderRadius: "6px", color: "#E8E8F0", fontSize: "13px", fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
        </div>

        {/* Platform */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#555", display: "block", marginBottom: "10px" }}>SELECT PLATFORM</label>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" as const }}>
            {PLATFORMS.map((p) => (
              <button key={p.id} onClick={() => handleChange("platform", p.id)} style={{ padding: "10px 20px", border: form.platform === p.id ? `1px solid ${p.color}` : "1px solid #1E1E2E", background: form.platform === p.id ? `${p.color}18` : "#0D0D15", color: form.platform === p.id ? p.color : "#666", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontFamily: "inherit", letterSpacing: "1px" }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        <div style={{ display: "grid", gap: "16px", marginBottom: "16px" }}>
          {[{ key: "product", label: "PRODUCT / SERVICE", placeholder: "e.g. Electrical insulating mats for industrial safety" }, { key: "audience", label: "TARGET AUDIENCE", placeholder: "e.g. Safety managers at power utilities" }, { key: "usp", label: "UNIQUE SELLING POINT", placeholder: "e.g. IEC 61111 certified, ships to 65+ countries" }].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#555", display: "block", marginBottom: "8px" }}>{label}</label>
              <textarea value={form[key as keyof typeof form]} onChange={(e) => handleChange(key, e.target.value)} placeholder={placeholder} rows={2} style={{ width: "100%", padding: "12px 14px", background: "#0D0D15", border: "1px solid #1E1E2E", borderRadius: "6px", color: "#E8E8F0", fontSize: "13px", fontFamily: "inherit", resize: "none" as const, outline: "none", boxSizing: "border-box" as const }} />
            </div>
          ))}
        </div>

        {/* Tone + Goal */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "28px" }}>
          {[{ key: "tone", label: "TONE", options: TONES }, { key: "goal", label: "CAMPAIGN GOAL", options: GOALS }].map(({ key, label, options }) => (
            <div key={key}>
              <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#555", display: "block", marginBottom: "8px" }}>{label}</label>
              <select value={form[key as keyof typeof form]} onChange={(e) => handleChange(key, e.target.value)} style={{ width: "100%", padding: "12px 14px", background: "#0D0D15", border: "1px solid #1E1E2E", borderRadius: "6px", color: "#E8E8F0", fontSize: "13px", fontFamily: "inherit", outline: "none" }}>
                {options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>

        {/* Button */}
        <button onClick={generate} disabled={loading || !form.product || !form.audience || !form.usp || !apiKey} style={{ width: "100%", padding: "16px", background: loading ? "#1E1E2E" : "linear-gradient(135deg, #7C3AED, #2563EB)", border: "none", borderRadius: "8px", color: loading ? "#555" : "#FFF", fontSize: "13px", fontFamily: "inherit", fontWeight: "700", letterSpacing: "3px", cursor: "pointer", marginBottom: "32px" }}>
          {loading ? "⚡ GENERATING..." : "⚡ GENERATE AD COPY"}
        </button>

        {/* Error */}
        {result?.error && <div style={{ padding: "16px", background: "#1A0A0A", border: "1px solid #5C1A1A", borderRadius: "8px", color: "#FF6B6B" }}>{result.error}</div>}

        {/* Results */}
        {result?.copies && (
          <div style={{ display: "grid", gap: "16px" }}>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#555" }}>✓ {result.copies.length} VARIANTS — {selectedPlatform?.label.toUpperCase()}</div>
            {result.copies.map((variant: any, vi: number) => (
              <div key={vi} style={{ background: "#0D0D15", border: "1px solid #1E1E2E", borderRadius: "10px", overflow: "hidden" }}>
                <div style={{ padding: "14px 20px", borderBottom: "1px solid #1E1E2E", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0A0A12" }}>
                  <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "2px", color: "#7C3AED" }}>{variant.variant}</div>
                  <button onClick={() => copy(variant.elements.map((e: any) => `${e.label}: ${e.content}`).join("\n"), `v-${vi}`)} style={{ background: "none", border: "1px solid #1E1E2E", color: copied === `v-${vi}` ? "#22C55E" : "#555", padding: "4px 12px", borderRadius: "4px", fontSize: "10px", cursor: "pointer", fontFamily: "inherit" }}>
                    {copied === `v-${vi}` ? "✓ COPIED" : "COPY ALL"}
                  </button>
                </div>
                <div style={{ padding: "16px 20px" }}>
                  {variant.elements.map((el: any, ei: number) => (
                    <div key={ei} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", padding: "10px 0", borderBottom: ei < variant.elements.length - 1 ? "1px solid #111120" : "none" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#444", marginBottom: "4px" }}>{el.label.toUpperCase()}</div>
                        <div style={{ fontSize: "14px", color: "#E8E8F0", lineHeight: "1.5" }}>{el.content}</div>
                      </div>
                      <button onClick={() => copy(el.content, `${vi}-${ei}`)} style={{ background: "none", border: "1px solid #1E1E2E", color: copied === `${vi}-${ei}` ? "#22C55E" : "#444", padding: "3px 8px", borderRadius: "4px", fontSize: "9px", cursor: "pointer", fontFamily: "inherit" }}>
                        {copied === `${vi}-${ei}` ? "✓" : "COPY"}
                      </button>
                    </div>
                  ))}
                  <div style={{ marginTop: "14px", padding: "10px 14px", background: "#0A0A12", borderLeft: "2px solid #7C3AED", borderRadius: "4px", fontSize: "11px", color: "#888" }}>
                    💡 {variant.tip}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}