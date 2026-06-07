import { useState, useEffect } from 'react'
import { paymentAPI } from '../services/api'
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function WalletPage() {
  const { user, updateUser } = useAuth()
  const [balance, setBalance]   = useState(0)
  const [txs, setTxs]           = useState([])
  const [amount, setAmount]     = useState('')
  const [loading, setLoading]   = useState(true)
  const [adding, setAdding]     = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([paymentAPI.walletBalance(), paymentAPI.walletTxs(0)])
      .then(([b, t]) => {
        setBalance(parseFloat(b.data.data?.balance || 0))
        setTxs(t.data.data?.content || [])
      }).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const addMoney = async e => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amt || amt < 10) { toast.error('Minimum top-up is ₹10'); return }
    setAdding(true)
    try {
      const res = await paymentAPI.addWalletMoney(amt)
      setBalance(parseFloat(res.data.data?.newBalance || 0))
      updateUser({ walletBalance: res.data.data?.newBalance })
      setAmount('')
      load()
      toast.success(`₹${amt} added to wallet!`)
    } catch { toast.error('Top-up failed') }
    finally { setAdding(false) }
  }

  const quickAmounts = [100, 200, 500, 1000]

  return (
    <div className="page fade-in" style={{ maxWidth: 680 }}>
      <div className="page-title-row">
        <h2>My Wallet</h2>
        <button className="btn btn-secondary btn-sm" onClick={load}><RefreshCw size={14} /></button>
      </div>

      {/* Balance Card */}
      <div style={{ background: 'linear-gradient(135deg, #FF6B00, #cc4400)', borderRadius: 20, padding: '32px 28px', color: '#fff', marginBottom: 24, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -20, right: -20, fontSize: 120, opacity: .07 }}>💳</div>
        <div style={{ fontSize: 13, opacity: .8, marginBottom: 8 }}>AVAILABLE BALANCE</div>
        <div style={{ fontSize: '2.8rem', fontWeight: 900, marginBottom: 4 }}>₹{balance.toFixed(2)}</div>
        <div style={{ fontSize: 13, opacity: .7 }}>TaxiGo Wallet · Instant payments</div>
      </div>

      {/* Add money */}
      <div className="card mb-4">
        <div className="card-header"><h4>Add Money</h4></div>
        <div className="card-body">
          <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            {quickAmounts.map(q => (
              <button key={q} className={`btn btn-sm ${amount == q ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setAmount(String(q))}>
                ₹{q}
              </button>
            ))}
          </div>
          <form onSubmit={addMoney} style={{ display: 'flex', gap: 10 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--text-secondary)' }}>₹</span>
              <input className="form-control" style={{ paddingLeft: 28 }} type="number" min="10" max="10000"
                placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={adding}>
              {adding ? <span className="spinner spinner-sm" /> : <><Plus size={16} /> Add</>}
            </button>
          </form>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>Min ₹10 · Max ₹10,000 per transaction</p>
        </div>
      </div>

      {/* Transactions */}
      <div className="card">
        <div className="card-header"><h4>Transaction History</h4></div>
        {loading ? <div className="page-loader"><div className="spinner" /></div>
        : txs.length === 0 ? (
          <div className="card-body" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💸</div>
            <p style={{ color: 'var(--text-secondary)' }}>No transactions yet</p>
          </div>
        ) : (
          <div>
            {txs.map(tx => (
              <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: tx.type === 'CREDIT' ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {tx.type === 'CREDIT' ? <ArrowDownLeft size={18} color="var(--success)" /> : <ArrowUpRight size={18} color="var(--danger)" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{tx.description}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: tx.type === 'CREDIT' ? 'var(--success)' : 'var(--danger)', fontSize: 15 }}>
                    {tx.type === 'CREDIT' ? '+' : '-'}₹{parseFloat(tx.amount).toFixed(2)}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Bal: ₹{parseFloat(tx.balanceAfter).toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
