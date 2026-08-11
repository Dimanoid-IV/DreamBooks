const fallback = [
  { id: "UNS-TLN-001", city: "Tallinn", name: "Lasnamäe Centrum Unisend", address: "Mustakivi tee 13" },
  { id: "UNS-TLN-002", city: "Tallinn", name: "Kristiine Keskus Unisend", address: "Endla 45" },
  { id: "UNS-TLN-003", city: "Tallinn", name: "Ülemiste Keskus Unisend", address: "Suur-Sõjamäe 4" },
  { id: "UNS-TRT-001", city: "Tartu", name: "Lõunakeskus Unisend", address: "Ringtee 75" },
  { id: "UNS-TRT-002", city: "Tartu", name: "Tasku Keskus Unisend", address: "Turu 2" },
  { id: "UNS-PRN-001", city: "Pärnu", name: "Kaubamajakas Unisend", address: "Papiniidu 8" },
  { id: "UNS-NRV-001", city: "Narva", name: "Astri Keskus Unisend", address: "Tallinna mnt 41" },
  { id: "UNS-VIL-001", city: "Viljandi", name: "Uku Keskus Unisend", address: "Tallinna 41" },
];

type SourceLocker = Record<string, unknown>;

function normalize(item: SourceLocker) {
  const id = String(item.id ?? item.terminalId ?? item.code ?? "");
  const name = String(item.name ?? item.terminalName ?? item.title ?? "");
  const city = String(item.city ?? item.locality ?? "");
  const address = String(item.address ?? item.streetAddress ?? item.fullAddress ?? "");
  return id && name && city && address ? { id, name, city, address } : null;
}

export async function GET() {
  const url = process.env.UNISEND_LOCKERS_URL;
  const token = process.env.UNISEND_API_TOKEN;
  if (!url) return Response.json({ source: "demo", lockers: fallback });

  try {
    const response = await fetch(url, {
      headers: token ? { authorization: `Bearer ${token}` } : undefined,
    });
    if (!response.ok) throw new Error("locker_feed_failed");
    const body = await response.json() as SourceLocker[] | { data?: SourceLocker[]; lockers?: SourceLocker[] };
    const raw = Array.isArray(body) ? body : body.lockers ?? body.data ?? [];
    const lockers = raw.map(normalize).filter(Boolean);
    if (!lockers.length) throw new Error("locker_feed_empty");
    return Response.json({ source: "unisend", lockers }, { headers: { "cache-control": "public, max-age=3600" } });
  } catch {
    return Response.json({ source: "fallback", lockers: fallback }, { headers: { "cache-control": "public, max-age=300" } });
  }
}
