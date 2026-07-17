import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  MapPin,
  BedDouble,
  Bath,
  CalendarDays,
  Send,
  Loader2,
  Sparkles,
  Users,
  FileText,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";

// ---------------------------------------------------------------
// Design tokens (kept out of Tailwind's arbitrary-value syntax —
// this sandbox only ships Tailwind's predefined utility classes,
// so all custom color/type values are applied via inline style)
// ---------------------------------------------------------------
const NAVY = "#152238";
const NAVY_DEEP = "#0C1424";
const STONE = "#F6F3EC";
const CARD = "#FFFFFF";
const GOLD = "#B8934A";
const GOLD_DEEP = "#8C6D34";
const INK = "#1C1F26";
const SLATE = "#5B6472";
const HAIRLINE = "#E3DFD3";
const GREEN = "#3F7A63";
const GREEN_BG = "#E7F1EC";
const AMBER = "#B8790B";
const AMBER_BG = "#FBF0DD";

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

const currency = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const formatDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// ---------------------------------------------------------------
// Mock data — modeled on the real propedge_cma schema and the
// actual Atlanta-metro listings loaded into Static_Property_Inventory
// ---------------------------------------------------------------
const LISTINGS = [
  { id: 1, address: "216 Pineland Road NW", subdivision: "Chastain Park", city: "Atlanta", county: "Fulton", price: 3999000, sqftPrice: 775.15, beds: 5, fullBaths: 5, halfBaths: 2, yearBuilt: 2019, onMarket: "2026-05-12" },
  { id: 2, address: "3014 Greendale Drive NW", subdivision: "Westminster Milmar", city: "Atlanta", county: "Fulton", price: 1700000, sqftPrice: 339.66, beds: 4, fullBaths: 3, halfBaths: 1, yearBuilt: 2005, onMarket: "2026-06-01" },
  { id: 3, address: "1294 Cauley Creek Overlook", subdivision: "Bellmoore Park", city: "Johns Creek", county: "Fulton", price: 1599999, sqftPrice: 381.68, beds: 5, fullBaths: 4, halfBaths: 1, yearBuilt: 2016, onMarket: "2026-06-14" },
  { id: 4, address: "1271 Carl Davis Rd", subdivision: null, city: "Monroe", county: "Walton", price: 1575000, sqftPrice: 146.16, beds: 4, fullBaths: 3, halfBaths: 0, yearBuilt: 1998, onMarket: "2026-06-20" },
  { id: 5, address: "1845 Remington Road", subdivision: "Dunwoody Forest", city: "Brookhaven", county: "DeKalb", price: 1575000, sqftPrice: 251.52, beds: 5, fullBaths: 4, halfBaths: 1, yearBuilt: 2011, onMarket: "2026-06-22" },
  { id: 6, address: "782 Ashford Green Way", subdivision: "Ashford Park", city: "Brookhaven", county: "DeKalb", price: 985000, sqftPrice: 298.4, beds: 4, fullBaths: 3, halfBaths: 0, yearBuilt: 2001, onMarket: "2026-06-28" },
  { id: 7, address: "410 Alpharetta Highway", subdivision: "Wills Landing", city: "Alpharetta", county: "Fulton", price: 875000, sqftPrice: 264.1, beds: 4, fullBaths: 2, halfBaths: 1, yearBuilt: 2008, onMarket: "2026-07-01" },
  { id: 8, address: "56 Marietta Square Ln", subdivision: "Marietta Heights", city: "Marietta", county: "Cobb", price: 649000, sqftPrice: 231.9, beds: 3, fullBaths: 2, halfBaths: 1, yearBuilt: 1995, onMarket: "2026-07-03" },
  { id: 9, address: "1189 Decatur Mill Rd", subdivision: "Oakhurst", city: "Decatur", county: "DeKalb", price: 725000, sqftPrice: 305.7, beds: 3, fullBaths: 2, halfBaths: 0, yearBuilt: 1948, onMarket: "2026-07-05" },
  { id: 10, address: "3390 Peachtree Corners Cir", subdivision: "Simpson Woods", city: "Peachtree Corners", county: "Gwinnett", price: 560000, sqftPrice: 189.4, beds: 3, fullBaths: 2, halfBaths: 1, yearBuilt: 1988, onMarket: "2026-07-08" },
  { id: 11, address: "912 Grant Park Ave SE", subdivision: "Grant Park", city: "Atlanta", county: "Fulton", price: 799000, sqftPrice: 342.2, beds: 3, fullBaths: 2, halfBaths: 1, yearBuilt: 1925, onMarket: "2026-07-10" },
  { id: 12, address: "254 Suwanee Dam Rd", subdivision: "River Club", city: "Suwanee", county: "Gwinnett", price: 615000, sqftPrice: 178.9, beds: 4, fullBaths: 3, halfBaths: 0, yearBuilt: 2003, onMarket: "2026-07-12" },
];

const CLIENTS = [
  { id: 1, name: "Marcus Whitfield", targetCity: "Brookhaven", targetCounty: "DeKalb", maxPrice: 1650000, minBedrooms: 4 },
  { id: 2, name: "Priya Anand", targetCity: "Alpharetta", targetCounty: "Fulton", maxPrice: 950000, minBedrooms: 3 },
  { id: 3, name: "Devon Carter", targetCity: "Decatur", targetCounty: "DeKalb", maxPrice: 780000, minBedrooms: 3 },
  { id: 4, name: "Lena Ferraro", targetCity: "Marietta", targetCounty: "Cobb", maxPrice: 700000, minBedrooms: 3 },
  { id: 5, name: "Isaiah Boone", targetCity: "Suwanee", targetCounty: "Gwinnett", maxPrice: 650000, minBedrooms: 4 },
];

const CMA_REPORTS = [
  { id: 1, client: "Marcus Whitfield", subject: "1845 Remington Road, Brookhaven", comps: 6, confidence: 92, estLow: 1520000, estHigh: 1610000, generated: "2026-07-10" },
  { id: 2, client: "Priya Anand", subject: "410 Alpharetta Highway, Alpharetta", comps: 5, confidence: 87, estLow: 840000, estHigh: 905000, generated: "2026-07-11" },
  { id: 3, client: "Devon Carter", subject: "1189 Decatur Mill Rd, Decatur", comps: 4, confidence: 79, estLow: 690000, estHigh: 745000, generated: "2026-07-13" },
  { id: 4, client: "Lena Ferraro", subject: "56 Marietta Square Ln, Marietta", comps: 5, confidence: 84, estLow: 615000, estHigh: 665000, generated: "2026-07-14" },
];

// ---------------------------------------------------------------
// Match ring — signature element. Encodes how well a listing
// fits the selected client's criteria (price, county, bedrooms).
// ---------------------------------------------------------------
function MatchRing({ score, size = 52 }) {
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color = score >= 80 ? GREEN : score >= 50 ? AMBER : SLATE;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={HAIRLINE} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: size > 44 ? 13 : 11,
          color: INK,
        }}
      >
        {score}
      </div>
    </div>
  );
}

function computeMatch(listing, client) {
  if (!client) {
    // "comp strength" — deterministic pseudo-score reflecting how many
    // nearby comps exist (stand-in for a real market-density calc)
    const seed = (listing.id * 37) % 100;
    return 55 + (seed % 40);
  }
  let score = 0;
  if (listing.county === client.targetCounty) score += 35;
  if (listing.city === client.targetCity) score += 25;
  if (listing.price <= client.maxPrice) score += 25;
  else {
    const over = (listing.price - client.maxPrice) / client.maxPrice;
    score += Math.max(0, 25 - over * 60);
  }
  if (listing.beds >= client.minBedrooms) score += 15;
  return Math.max(4, Math.min(99, Math.round(score)));
}

// ---------------------------------------------------------------
// UI atoms
// ---------------------------------------------------------------
function Pill({ children, tone = "neutral" }) {
  const tones = {
    neutral: { bg: STONE, fg: SLATE },
    gold: { bg: "#F3E9D4", fg: GOLD_DEEP },
    green: { bg: GREEN_BG, fg: GREEN },
  };
  const t = tones[tone];
  return (
    <span
      style={{
        background: t.bg,
        color: t.fg,
        fontFamily: SANS,
        fontSize: 11,
        fontWeight: 600,
        padding: "3px 9px",
        borderRadius: 999,
        letterSpacing: 0.2,
      }}
    >
      {children}
    </span>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${HAIRLINE}`,
        borderRadius: 10,
        padding: "18px 20px",
        flex: 1,
        minWidth: 150,
      }}
    >
      <div style={{ fontFamily: SANS, fontSize: 12, color: SLATE, fontWeight: 600, letterSpacing: 0.3 }}>
        {label}
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 30, color: NAVY, marginTop: 6 }}>{value}</div>
      {sub && (
        <div style={{ fontFamily: SANS, fontSize: 11.5, color: SLATE, marginTop: 4 }}>{sub}</div>
      )}
    </div>
  );
}

function ListingCard({ listing, client }) {
  const score = computeMatch(listing, client);
  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${HAIRLINE}`,
        borderRadius: 10,
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ fontFamily: SERIF, fontSize: 20, color: NAVY }}>{currency(listing.price)}</div>
          <div style={{ fontFamily: SANS, fontSize: 11.5, color: SLATE, marginTop: 2 }}>
            ${listing.sqftPrice.toFixed(2)} / sqft
          </div>
        </div>
        <MatchRing score={score} />
      </div>

      <div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 13.5, color: INK }}>{listing.address}</div>
        <div style={{ fontFamily: SANS, fontSize: 12, color: SLATE, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
          <MapPin size={12} color={SLATE} />
          {listing.subdivision ? `${listing.subdivision}, ` : ""}
          {listing.city}, {listing.county} County
        </div>
      </div>

      <div style={{ display: "flex", gap: 14, fontFamily: SANS, fontSize: 12, color: SLATE }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <BedDouble size={13} /> {listing.beds} bd
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Bath size={13} /> {listing.fullBaths + listing.halfBaths * 0.5} ba
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <CalendarDays size={13} /> {listing.yearBuilt}
        </span>
      </div>

      <div style={{ borderTop: `1px solid ${HAIRLINE}`, paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: SANS, fontSize: 11, color: SLATE }}>
          On market {formatDate(listing.onMarket)}
        </span>
        {client ? <Pill tone={score >= 80 ? "green" : "neutral"}>{score >= 80 ? "Strong match" : "Possible fit"}</Pill> : <Pill>Comp strength</Pill>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Tab: Dashboard
// ---------------------------------------------------------------
function DashboardTab({ setActiveTab }) {
  const avgPrice = Math.round(LISTINGS.reduce((s, l) => s + l.price, 0) / LISTINGS.length);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <StatCard label="ACTIVE LISTINGS" value={LISTINGS.length} sub="Atlanta metro" />
        <StatCard label="CLIENTS" value={CLIENTS.length} sub="Active criteria on file" />
        <StatCard label="CMA REPORTS" value={CMA_REPORTS.length} sub="Generated this month" />
        <StatCard label="AVG. LIST PRICE" value={currency(avgPrice)} sub="Across active inventory" />
      </div>

      <div>
        <div style={{ fontFamily: SERIF, fontSize: 20, color: NAVY, marginBottom: 12 }}>Recent activity</div>
        <div style={{ background: CARD, border: `1px solid ${HAIRLINE}`, borderRadius: 10, overflow: "hidden" }}>
          {CMA_REPORTS.map((r, i) => (
            <div
              key={r.id}
              onClick={() => setActiveTab("reports")}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                borderTop: i === 0 ? "none" : `1px solid ${HAIRLINE}`,
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <MatchRing score={r.confidence} size={38} />
                <div>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 13, color: INK }}>
                    CMA generated for {r.client}
                  </div>
                  <div style={{ fontFamily: SANS, fontSize: 11.5, color: SLATE, marginTop: 2 }}>
                    {r.subject} &middot; {r.comps} comps
                  </div>
                </div>
              </div>
              <ChevronRight size={16} color={SLATE} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Tab: Listings
// ---------------------------------------------------------------
function ListingsTab() {
  const [query, setQuery] = useState("");
  const [clientId, setClientId] = useState("");

  const client = CLIENTS.find((c) => String(c.id) === clientId) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = LISTINGS;
    if (q) {
      list = list.filter(
        (l) =>
          l.address.toLowerCase().includes(q) ||
          (l.subdivision || "").toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.county.toLowerCase().includes(q)
      );
    }
    if (client) {
      list = [...list].sort((a, b) => computeMatch(b, client) - computeMatch(a, client));
    }
    return list;
  }, [query, client]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div
          style={{
            flex: "1 1 260px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: CARD,
            border: `1px solid ${HAIRLINE}`,
            borderRadius: 8,
            padding: "9px 12px",
          }}
        >
          <Search size={15} color={SLATE} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search address, subdivision, city, or county"
            style={{
              border: "none",
              outline: "none",
              fontFamily: SANS,
              fontSize: 13,
              color: INK,
              width: "100%",
              background: "transparent",
            }}
          />
        </div>
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          style={{
            fontFamily: SANS,
            fontSize: 13,
            color: INK,
            background: CARD,
            border: `1px solid ${HAIRLINE}`,
            borderRadius: 8,
            padding: "9px 12px",
          }}
        >
          <option value="">Sort by comp strength</option>
          {CLIENTS.map((c) => (
            <option key={c.id} value={c.id}>
              Match to {c.name}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
          gap: 16,
        }}
      >
        {filtered.map((l) => (
          <ListingCard key={l.id} listing={l} client={client} />
        ))}
        {filtered.length === 0 && (
          <div style={{ fontFamily: SANS, fontSize: 13, color: SLATE }}>No listings match that search.</div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Tab: Clients
// ---------------------------------------------------------------
function ClientsTab({ setActiveTab }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {CLIENTS.map((c) => {
        const topMatches = [...LISTINGS]
          .map((l) => ({ l, score: computeMatch(l, c) }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
        return (
          <div
            key={c.id}
            style={{
              background: CARD,
              border: `1px solid ${HAIRLINE}`,
              borderRadius: 10,
              padding: 18,
              display: "flex",
              gap: 20,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                background: NAVY,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 14,
                flexShrink: 0,
              }}
            >
              {c.name.split(" ").map((n) => n[0]).join("")}
            </div>

            <div style={{ minWidth: 190 }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 14.5, color: INK }}>{c.name}</div>
              <div style={{ fontFamily: SANS, fontSize: 12, color: SLATE, marginTop: 3 }}>
                {c.targetCity}, {c.targetCounty} County &middot; up to {currency(c.maxPrice)} &middot; {c.minBedrooms}+ bd
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flex: 1, justifyContent: "flex-end", flexWrap: "wrap" }}>
              {topMatches.map(({ l, score }) => (
                <div
                  key={l.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: STONE,
                    borderRadius: 8,
                    padding: "6px 10px",
                  }}
                >
                  <MatchRing score={score} size={30} />
                  <span style={{ fontFamily: SANS, fontSize: 11.5, color: INK, maxWidth: 110 }}>
                    {l.address.split(",")[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------
// Tab: CMA Reports
// ---------------------------------------------------------------
function ReportsTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {CMA_REPORTS.map((r) => (
        <div
          key={r.id}
          style={{
            background: CARD,
            border: `1px solid ${HAIRLINE}`,
            borderRadius: 10,
            padding: 18,
            display: "flex",
            gap: 18,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <MatchRing score={r.confidence} size={54} />
          <div style={{ flex: "1 1 220px" }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 14, color: INK }}>{r.subject}</div>
            <div style={{ fontFamily: SANS, fontSize: 12, color: SLATE, marginTop: 3 }}>
              Prepared for {r.client} &middot; {r.comps} comparable properties
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: SERIF, fontSize: 17, color: NAVY }}>
              {currency(r.estLow)} &ndash; {currency(r.estHigh)}
            </div>
            <div style={{ fontFamily: SANS, fontSize: 11, color: SLATE, marginTop: 2 }}>
              Generated {formatDate(r.generated)}
            </div>
          </div>
          <Pill tone="gold">AI-generated</Pill>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------
// Tab: Ask AI — functional RAG-style chat grounded in mock listings
// ---------------------------------------------------------------
function getAssistantReply(question) {
  const query = question.toLowerCase();
  const client = CLIENTS.find((item) => query.includes(item.name.toLowerCase()));
  const city = [...new Set(LISTINGS.map((item) => item.city))].find((item) =>
    query.includes(item.toLowerCase()),
  );

  if (client) {
    const matches = LISTINGS.map((listing) => ({
      listing,
      score: computeMatch(listing, client),
    }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    return `The strongest matches for ${client.name} are ${matches
      .map(({ listing, score }) => `${listing.address} at ${currency(listing.price)} (${score}% match)`)
      .join(", ")}.`;
  }

  if (city) {
    const matches = LISTINGS.filter((listing) => listing.city === city).sort(
      (a, b) => a.price - b.price,
    );
    return matches.length
      ? `${city} has ${matches.length} active ${matches.length === 1 ? "listing" : "listings"}: ${matches
          .map((listing) => `${listing.address} at ${currency(listing.price)}`)
          .join(", ")}.`
      : `There are no active listings in ${city} right now.`;
  }

  if (query.includes("cma") || query.includes("report")) {
    const latest = [...CMA_REPORTS].sort((a, b) => b.generated.localeCompare(a.generated))[0];
    return `There are ${CMA_REPORTS.length} CMA reports. The latest is ${latest.subject} for ${latest.client}, with a ${latest.confidence}% confidence range of ${currency(latest.estLow)} to ${currency(latest.estHigh)}.`;
  }

  const averagePrice = Math.round(
    LISTINGS.reduce((total, listing) => total + listing.price, 0) / LISTINGS.length,
  );
  return `I can compare the ${LISTINGS.length} active listings, match properties for any of the ${CLIENTS.length} clients, or summarize the ${CMA_REPORTS.length} CMA reports. The current average list price is ${currency(averagePrice)}.`;
}

function AskAiTab() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "I'm grounded in the current Atlanta-metro inventory. Ask me things like \"what should I list a 4-bed in Brookhaven at\" or \"find comps for Marcus Whitfield.\"",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const nextMessages = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const reply = getAssistantReply(text);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "I couldn't reach the assistant service. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: CARD,
        border: `1px solid ${HAIRLINE}`,
        borderRadius: 10,
        height: 520,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 18px",
          borderBottom: `1px solid ${HAIRLINE}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Sparkles size={16} color={GOLD_DEEP} />
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 13, color: INK }}>
          PropEdge Assistant
        </span>
        <span style={{ fontFamily: SANS, fontSize: 11, color: SLATE, marginLeft: "auto" }}>
          Grounded in current inventory
        </span>
      </div>

      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "78%",
              background: m.role === "user" ? NAVY : STONE,
              color: m.role === "user" ? "#fff" : INK,
              borderRadius: 12,
              padding: "10px 14px",
              fontFamily: SANS,
              fontSize: 13,
              lineHeight: 1.5,
              whiteSpace: "pre-wrap",
            }}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 8, color: SLATE, fontFamily: SANS, fontSize: 12.5 }}>
            <Loader2 size={14} className="spin-icon" />
            Thinking…
          </div>
        )}
      </div>

      <div style={{ borderTop: `1px solid ${HAIRLINE}`, padding: 12, display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about listings, comps, or a client's criteria"
          style={{
            flex: 1,
            border: `1px solid ${HAIRLINE}`,
            borderRadius: 8,
            padding: "9px 12px",
            fontFamily: SANS,
            fontSize: 13,
            outline: "none",
          }}
        />
        <button
          onClick={send}
          disabled={loading}
          style={{
            background: NAVY,
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: SANS,
            fontSize: 13,
            fontWeight: 600,
            cursor: loading ? "default" : "pointer",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Send size={14} />
          Send
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Root app
// ---------------------------------------------------------------
const TABS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "listings", label: "Listings", icon: MapPin },
  { key: "clients", label: "Clients", icon: Users },
  { key: "reports", label: "CMA reports", icon: FileText },
  { key: "ask", label: "Ask AI", icon: Sparkles },
];

export default function PropEdgeAgentApp() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div style={{ fontFamily: SANS, minHeight: 640, background: STONE }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin-icon { animation: spin 0.9s linear infinite; }
      `}</style>

      <div style={{ background: NAVY, color: "#fff" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 22 }}>PropEdge</span>
            <span style={{ fontFamily: SANS, fontSize: 11.5, color: "#B9C2D6", letterSpacing: 0.4 }}>
              CMA &middot; ATLANTA METRO
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontFamily: SANS, fontSize: 13 }}>Azhane Thompson</span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: GOLD,
                color: NAVY_DEEP,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              AT
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px", display: "flex", gap: 4 }}>
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: active ? "#fff" : "#9AA6BD",
                  fontFamily: SANS,
                  fontSize: 13,
                  fontWeight: 600,
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  cursor: "pointer",
                  borderBottom: active ? `2px solid ${GOLD}` : "2px solid transparent",
                }}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 24px 60px" }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: SERIF, fontSize: 26, color: NAVY }}>
            {TABS.find((t) => t.key === activeTab).label}
          </div>
        </div>

        {activeTab === "dashboard" && <DashboardTab setActiveTab={setActiveTab} />}
        {activeTab === "listings" && <ListingsTab />}
        {activeTab === "clients" && <ClientsTab setActiveTab={setActiveTab} />}
        {activeTab === "reports" && <ReportsTab />}
        {activeTab === "ask" && <AskAiTab />}
      </div>
    </div>
  );
}
