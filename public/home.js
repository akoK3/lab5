const insertText = document.getElementById("insertText");
const searchText = document.getElementById("searchText");
const insertBtn = document.getElementById("insertBtn");
const searchBtn = document.getElementById("searchBtn");
const resultsEl = document.getElementById("results");

function show(objOrText) {
  resultsEl.textContent =
    typeof objOrText === "string" ? objOrText : JSON.stringify(objOrText, null, 2);
}

function parseJsonFromTextarea(textarea, label) {
  // IMPORTANT: must use normal quotes " not smart quotes ”
  const raw = textarea.value.trim();
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(`${label} is not valid JSON. Use normal quotes ".\n\n${e.message}`);
  }
}

async function safeReadResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();

  // If server returned HTML, show it (this is your "<!DOCTYPE" problem)
  if (!contentType.includes("application/json")) {
    throw new Error(
      `Server did NOT return JSON.\nStatus: ${res.status}\nContent-Type: ${contentType}\n\nFirst 200 chars:\n${text.slice(
        0,
        200
      )}`
    );
  }

  // Parse JSON
  return JSON.parse(text);
}

insertBtn.addEventListener("click", async () => {
  try {
    const doc = parseJsonFromTextarea(insertText, "Insert JSON");

    const res = await fetch("/insert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc),
    });

    const data = await safeReadResponse(res);
    if (!res.ok) throw new Error(data.error || "Insert failed.");

    show({ action: "insert", inserted: data });
  } catch (err) {
    show(`ERROR (insert): ${err.message}`);
  }
});

searchBtn.addEventListener("click", async () => {
  try {
    const query = parseJsonFromTextarea(searchText, "Search JSON");

    const res = await fetch("/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(query),
    });

    const data = await safeReadResponse(res);
    if (!res.ok) throw new Error(data.error || "Search failed.");

    show({
      action: "search",
      query,
      results: data,
      count: Array.isArray(data) ? data.length : 0,
    });
  } catch (err) {
    show(`ERROR (search): ${err.message}`);
  }
});