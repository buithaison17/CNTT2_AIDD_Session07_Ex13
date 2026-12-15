import {db} from './db.js';

export const COLLEAGUES = ['Nam', 'Hà', 'Lan', 'Minh'];

const now = () => (process.env.APP_NOW ? new Date(process.env.APP_NOW) : new Date());

export const hasStarted = (date, startTime) => new Date(`${date}T${startTime}`) <= now();

export function transferBooking(id, {from, to}) {
  if (!from || !COLLEAGUES.includes(to)) return [400, {error: 'Người nhận không hợp lệ'}];
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND cancelled_at IS NULL').get(id);
  if (!booking) return [404, {error: 'Không tìm thấy'}];
  if (booking.owner !== from) return [403, {error: 'Chỉ chủ lịch được chuyển'}];
  if (to === from) return [400, {error: 'Không thể chuyển cho chính mình'}];
  if (hasStarted(booking.date, booking.start_time)) return [409, {error: 'Lịch đã bắt đầu, không chuyển được'}];

  const clash = db
    .prepare('SELECT title, start_time, end_time FROM bookings WHERE owner = ? AND date = ? AND cancelled_at IS NULL AND start_time < ? AND end_time > ?')
    .get(to, booking.date, booking.end_time, booking.start_time);
  if (clash) {
    return [409, {error: `${to} đã có lịch “${clash.title}” lúc ${clash.start_time}–${clash.end_time}`}];
  }

  db.exec('BEGIN');
  try {
    db.prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ?').run(new Date().toISOString(), id);
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, transferred_from) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(booking.room_id, to, booking.title, booking.date, booking.start_time, booking.end_time, from);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return [200, {ok: true}];
}
