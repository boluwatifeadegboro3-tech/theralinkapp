export interface CsvMember {
  role: string;
  joined_at: string;
  profile?: { nickname: string | null; email: string };
}

/** Quotes a cell, and stops spreadsheet apps reading a name as a formula. */
const csvCell = (raw: string) => {
  const v = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
};

/** Members as a spreadsheet file: names, emails, roles and join dates only. */
export function membersCsv(members: CsvMember[]): string {
  const rows = members.map((m) => [m.profile?.nickname ?? '', m.profile?.email ?? '', m.role, (m.joined_at || '').slice(0, 10)]);
  return [['Name', 'Email', 'Role', 'Joined'], ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
}

