const pad = (n) => String(n).padStart(2, '0');
const day = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const clean = (s) => String(s || '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');

export function downloadDeadlines(deadlines) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const events = deadlines.filter((d) => d.t && d.when !== 'Passed').flatMap((d, i) => {
    const start = new Date(d.t);
    const end = new Date(d.t);
    end.setDate(end.getDate() + 1);
    return [
      'BEGIN:VEVENT',
      `UID:${d.t}-${i}@auibridge`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(start)}`,
      `DTEND;VALUE=DATE:${day(end)}`,
      `SUMMARY:${clean(d.name)}`,
      `DESCRIPTION:${clean('Source: ' + d.source)}`,
      'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', 'DESCRIPTION:Deadline in one week', 'END:VALARM',
      'END:VEVENT',
    ];
  });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AUIBridge//EN', ...events, 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'exchange-deadlines.ics';
  a.click();
  URL.revokeObjectURL(url);
}