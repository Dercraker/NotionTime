import type { NotionTQ, NotionUser } from "@/types";

const NOTION_API = "/api/notion";
const NOTION_VERSION = "2022-06-28";

function notionHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "Notion-Version": NOTION_VERSION,
    "Content-Type": "application/json",
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Erreur Notion (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function fetchCurrentUser(token: string): Promise<NotionUser> {
  const res = await fetch(`${NOTION_API}/users/me`, {
    headers: notionHeaders(token),
  });
  const data = await handleResponse<{ id: string; name: string }>(res);
  return { id: data.id, name: data.name };
}

interface NotionPage {
  id: string;
  properties: Record<
    string,
    {
      type: string;
      title?: Array<{ plain_text: string }>;
      date?: { start: string } | null;
      number?: number | null;
      select?: { name: string } | null;
      rich_text?: Array<{ plain_text: string }>;
    }
  >;
}

interface QueryResponse {
  results: NotionPage[];
  has_more: boolean;
  next_cursor: string | null;
}

function extractTQ(page: NotionPage): NotionTQ | null {
  const props = page.properties;

  // Title (default Notion title property)
  let title = "";
  for (const prop of Object.values(props)) {
    if (prop.type === "title" && prop.title?.length) {
      title = prop.title.map((t) => t.plain_text).join("");
      break;
    }
  }

  // Date
  const dateProp = props["Date"];
  const dateStr = dateProp?.date?.start ?? null;
  if (!dateStr) return null;
  const date = dateStr.slice(0, 10); // YYYY-MM-DD

  // Temps (Min)
  const minProp = props["Temps (Min)"];
  const minutes = minProp?.number ?? 0;

  // Type
  const typeProp = props["Type"];
  const type = typeProp?.select?.name ?? null;

  return { id: page.id, title, date, type, minutes };
}

export async function fetchTQs(
  token: string,
  databaseId: string,
  startDate: string,
  endDate: string
): Promise<NotionTQ[]> {
  const results: NotionTQ[] = [];
  let cursor: string | undefined = undefined;

  do {
    const body: Record<string, unknown> = {
      filter: {
        and: [
          { property: "Date", date: { on_or_after: startDate } },
          { property: "Date", date: { on_or_before: endDate } },
        ],
      },
      sorts: [{ property: "Date", direction: "ascending" }],
      page_size: 100,
    };
    if (cursor) body.start_cursor = cursor;

    const res = await fetch(`${NOTION_API}/databases/${databaseId}/query`, {
      method: "POST",
      headers: notionHeaders(token),
      body: JSON.stringify(body),
    });

    const data = await handleResponse<QueryResponse>(res);

    for (const page of data.results) {
      const tq = extractTQ(page);
      if (tq) results.push(tq);
    }

    cursor = data.has_more && data.next_cursor ? data.next_cursor : undefined;
  } while (cursor);

  return results;
}
