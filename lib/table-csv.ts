export function exportTableCsv(filename: string, rows: (string | number)[][]) {
  const text = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${text}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readTableCsv(file: File, headers: string[]) {
  const text = (await file.text()).replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) { row.push(field); field = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      row.push(field); if (row.some((val) => val.trim().length > 0)) rows.push(row);
      row = []; field = "";
      if (char === "\r" && text[i + 1] === "\n") i++;
    } else field += char;
  }
  if (quoted) throw new Error("Unclosed CSV quote");
  row.push(field); if (row.some((val) => val.trim().length > 0)) rows.push(row);
  if (headers.some((header, i) => rows[0]?.[i]?.trim() !== header) || rows.length < 2 || rows.slice(1).some((record) => record.length !== headers.length)) throw new Error("Invalid CSV columns");
  return rows.slice(1);
}
