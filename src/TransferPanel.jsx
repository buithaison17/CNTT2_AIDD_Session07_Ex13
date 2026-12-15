import {useEffect, useState} from 'react';

export default function TransferPanel({booking, owner, when, onDone, onGone, onClose}) {
  const [colleagues, setColleagues] = useState([]);
  const [to, setTo] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/colleagues')
      .then((response) => response.json())
      .then((names) => setColleagues(names.filter((name) => name !== owner)))
      .catch(() => setError('Không tải được danh sách đồng nghiệp'));
  }, [owner]);

  const transfer = async () => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${booking.id}/transfer`, {
        method: 'PATCH',
        body: JSON.stringify({from: owner, to}),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 404) return onGone();
      if (!response.ok) throw new Error(result.error || 'Không thể chuyển lịch');
      onDone(to);
    } catch (err) {
      setError(err.message);
      setConfirming(false);
      setSaving(false);
    }
  };

  return (
    <div className="transfer-panel">
      {confirming ? (
        <p>Chuyển “{booking.title}” ({when}) cho {to}? Lịch sẽ không còn trong danh sách của bạn.</p>
      ) : (
        <label>
          Chuyển cho
          <select value={to} onChange={(event) => { setTo(event.target.value); setError(''); }}>
            <option value="">Chọn đồng nghiệp</option>
            {colleagues.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
      )}
      {error && <p className="booking-edit-error">{error}</p>}
      <div className="booking-edit-actions">
        {confirming ? (
          <>
            <button type="button" className="btn-primary" disabled={saving} onClick={transfer}>Chắc chắn chuyển</button>
            <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>Giữ lại</button>
          </>
        ) : (
          <>
            <button type="button" className="btn-primary" disabled={!to} onClick={() => setConfirming(true)}>Tiếp tục</button>
            <button type="button" className="btn-secondary" onClick={onClose}>Đóng</button>
          </>
        )}
      </div>
    </div>
  );
}
