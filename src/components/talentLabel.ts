// Older Unity exports sometimes store a quoted JSON string inside the label.
export function talentLabel(name = '') {
  if (name.startsWith('"') && name.endsWith('"')) {
    try {
      const decoded = JSON.parse(name);
      if (typeof decoded === 'string') return decoded;
    } catch { /* Keep literal quotes in authored names. */ }
  }
  return name;
}
