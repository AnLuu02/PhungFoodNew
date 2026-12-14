export function formatMinutesToTimeDisplay(totalMinutes?: number) {
  if (!totalMinutes) return 'Đang cập nhật';
  if (typeof totalMinutes !== 'number' || isNaN(totalMinutes)) {
    return '--:--';
  }

  const mins = Math.floor(totalMinutes);

  if (mins === 1440) {
    return '24:00';
  }

  const normalizedMinutes = ((mins % 1440) + 1440) % 1440;
  const hours = Math.floor(normalizedMinutes / 60);
  const minutes = normalizedMinutes % 60;

  const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  if (mins < 0) {
    return `${timeString} (Ngày hôm trước)`;
  }
  if (mins < 480) {
    return `${timeString} (Trước 08:00)`;
  }
  if (mins > 1440) {
    const extraDays = Math.floor(mins / 1440);
    const dayNote = extraDays === 1 ? 'Ngày hôm sau' : `+${extraDays} ngày`;
    return `${timeString} (${dayNote})`;
  }

  return timeString;
}
