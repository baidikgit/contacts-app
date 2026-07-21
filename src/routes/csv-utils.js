import Papa from "papaparse";
const PHONE_SLOTS = 3;

function buildFields() {
  const fields = ["Name", "Given Name", "Family Name"];
  for (let i = 1; i <= PHONE_SLOTS; i++) {
    fields.push(`Phone ${i} - Type`, `Phone ${i} - Value`);
  }
  fields.push("Notes");
  return fields;
}

export function contactsToCSV(contacts) {
  const fields = buildFields();

  const rows = contacts.map((c) => {
    const row = {
      Name: [c.first, c.last].filter(Boolean).join(" "),
      "Given Name": c.first ?? "",
      "Family Name": c.last ?? "",
      Notes: c.notes ?? "",
    };

    // Always emit all 3 phone slots (blank if unused) so every row has identical shape
    for (let i = 0; i < PHONE_SLOTS; i++) {
      const phone = c.phones?.[i];
      row[`Phone ${i + 1} - Type`] = phone?.label ?? "";
      row[`Phone ${i + 1} - Value`] = phone?.number ?? "";
    }

    return row;
  });

  // Passing `fields` explicitly is the actual fix — guarantees column order
  // and presence regardless of which row Papa looks at first.
  return Papa.unparse({ fields, data: rows });
}

export function downloadCSV(csvString, filename = "contacts-google.csv") {
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// tolerates both our own export format and  google contacts real expor headers.
export function parseCSVFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(mapRowsToContacts(results.data)),
      error: reject,
    });
  });
}

function mapRowsToContacts(rows) {
  return rows
    .map((row) => {
      const first = row["Given Name"] || row["First Name"] || "";
      const last = row["Family Name"] || row["Last Name"] || "";
      const notes = row["Notes"] || "";

      const phones = [];
      for (let i = 1; i <= 10 && phones.length < 3; i++) {
        const value = row[`Phone ${i} - Value`];
        if (value && value.trim()) {
          phones.push({
            label: (row[`Phone ${i} - Type`] || "Mobile").trim(),
            number: value.trim(),
          });
        }
      }

      return {
        first: first.trim(),
        last: last.trim(),
        notes: notes.trim(),
        phones,
      };
    })
    .filter((c) => c.first || c.last || c.phones.length); // drop fully blank rows
}
