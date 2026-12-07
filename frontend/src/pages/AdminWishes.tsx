import { useEffect, useState } from 'react'
import { adminApi, getErrorMessage } from '../lib/api'
import type { Wish } from '../lib/types'
import DataTable from '../components/admin/DataTable'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AdminWishes() {
  const [rows, setRows] = useState<Wish[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [editingId, setEditingId] = useState<number | string | null>(null)
  const [editName, setEditName] = useState('')
  const [editMessage, setEditMessage] = useState('')

  const load = () => {
    setLoading(true)
    adminApi.listWeddings()
      .then((list) => (list.length > 0 ? adminApi.listWishes(list[0].id) : Promise.resolve([] as Wish[])))
      .then(setRows)
      .catch((err) => setError(getErrorMessage(err, 'Không tải được lời chúc.')))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const act = async (id: number | string | undefined, action: 'approve' | 'reject' | 'delete') => {
    if (id === undefined) return
    setMsg(''); setError('')
    try {
      if (action === 'approve') await adminApi.approveWish(id)
      if (action === 'reject') await adminApi.rejectWish(id)
      if (action === 'delete') await adminApi.deleteWish(id)
      setMsg('Đã cập nhật lời chúc.')
      load()
    } catch (err) {
      setError(getErrorMessage(err, 'Thao tác thất bại.'))
    }
  }

  const startEdit = (w: Wish) => {
    setEditingId(w.id ?? null)
    setEditName(w.guestName || w.senderName || '')
    setEditMessage(w.message)
    setMsg(''); setError('')
  }

  const saveEdit = async () => {
    if (editingId === null) return
    if (!editName.trim() || !editMessage.trim()) { setError('Tên và lời chúc không được để trống.'); return }
    setMsg(''); setError('')
    try {
      await adminApi.updateWish(editingId, { senderName: editName.trim(), message: editMessage.trim() })
      setEditingId(null)
      setMsg('Đã lưu lời chúc.')
      load()
    } catch (err) {
      setError(getErrorMessage(err, 'Lưu lời chúc thất bại.'))
    }
  }

  if (loading) return <LoadingSpinner text="Đang tải lời chúc…" />
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brown-dark">Duyệt lời chúc</h1>
      <p className="mt-1 text-sm text-brown/70">{rows.length} lời chúc · Chờ duyệt: {rows.filter((w) => !w.approved && w.status !== 'APPROVED').length}</p>
      {msg && <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{msg}</p>}
      {error && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}
      <div className="card mt-6">
        <DataTable<Wish>
          rows={rows}
          columns={[
            {
              key: 'name', label: 'Tên',
              render: (r) => (r.id === editingId
                ? <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Tên người chúc" />
                : (r.guestName || r.senderName))
            },
            {
              key: 'msg', label: 'Lời chúc',
              render: (r) => (r.id === editingId
                ? <textarea className="input" rows={3} value={editMessage} onChange={(e) => setEditMessage(e.target.value)} aria-label="Lời chúc" />
                : r.message)
            },
            { key: 'status', label: 'Trạng thái', render: (r) => (r.approved || r.status === 'APPROVED' ? '✅ Đã duyệt' : '⏳ Chờ duyệt') },
            {
              key: 'actions', label: 'Thao tác',
              render: (r) => (r.id === editingId ? (
                <span className="flex gap-2">
                  <button type="button" onClick={saveEdit} className="rounded-full bg-brown px-3 py-1 text-xs font-semibold text-cream">Lưu</button>
                  <button type="button" onClick={() => setEditingId(null)} className="rounded-full bg-brown/10 px-3 py-1 text-xs font-semibold text-brown">Hủy</button>
                </span>
              ) : (
                <span className="flex gap-2">
                  <button type="button" onClick={() => act(r.id, 'approve')} className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">Duyệt</button>
                  <button type="button" onClick={() => act(r.id, 'reject')} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Từ chối</button>
                  <button type="button" onClick={() => startEdit(r)} className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">Sửa</button>
                  <button type="button" onClick={() => act(r.id, 'delete')} className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Xóa</button>
                </span>
              ))
            }
          ]}
        />
      </div>
    </div>
  )
}
