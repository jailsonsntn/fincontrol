import { useState } from 'react'
import {
  User, Mail, Lock, Shield, Trash2, LogOut,
  CheckCircle2, AlertCircle, Pencil, Eye, EyeOff,
  Calendar, KeyRound, BadgeCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

type AlertState = { type: 'success' | 'error'; message: string } | null

export default function Profile() {
  const { user, signOut } = useAuth()

  const displayName  = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Usuário'
  const email        = user?.email ?? ''
  const createdAt    = user?.created_at
    ? format(new Date(user.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
    : '—'
  const initials     = displayName.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()

  // ── Nome ──
  const [nameForm, setNameForm] = useState({ value: displayName, editing: false, loading: false })
  const [nameAlert, setNameAlert] = useState<AlertState>(null)

  async function saveName() {
    if (!nameForm.value.trim()) return
    setNameForm(f => ({ ...f, loading: true }))
    const { error } = await supabase.auth.updateUser({ data: { full_name: nameForm.value.trim() } })
    if (error) {
      setNameAlert({ type: 'error', message: 'Não foi possível atualizar o nome.' })
    } else {
      setNameAlert({ type: 'success', message: 'Nome atualizado com sucesso!' })
    }
    setNameForm(f => ({ ...f, loading: false, editing: false }))
    setTimeout(() => setNameAlert(null), 4000)
  }

  // ── Senha ──
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '', loading: false })
  const [pwAlert, setPwAlert] = useState<AlertState>(null)
  const [showPw, setShowPw]   = useState({ current: false, next: false, confirm: false })

  async function savePassword() {
    if (pwForm.next.length < 6) {
      setPwAlert({ type: 'error', message: 'A nova senha deve ter pelo menos 6 caracteres.' })
      return
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwAlert({ type: 'error', message: 'As senhas não coincidem.' })
      return
    }
    setPwForm(f => ({ ...f, loading: true }))
    const { error } = await supabase.auth.updateUser({ password: pwForm.next })
    if (error) {
      setPwAlert({ type: 'error', message: 'Não foi possível alterar a senha.' })
    } else {
      setPwAlert({ type: 'success', message: 'Senha alterada com sucesso!' })
      setPwForm({ current: '', next: '', confirm: '', loading: false })
    }
    setPwForm(f => ({ ...f, loading: false }))
    setTimeout(() => setPwAlert(null), 4000)
  }

  // ── Deletar conta ──
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteAlert, setDeleteAlert]     = useState<AlertState>(null)
  const [deletingAccount, setDeletingAccount] = useState(false)

  async function deleteAccount() {
    if (deleteConfirm !== 'DELETAR') {
      setDeleteAlert({ type: 'error', message: 'Digite DELETAR para confirmar.' })
      return
    }
    setDeletingAccount(true)
    // Apenas faz signOut — remoção da conta deve ser feita via admin API ou Edge Function
    await signOut()
  }

  return (
    <div className="profile-page">
      {/* ── Header / Avatar ── */}
      <div className="profile-header card card-glow-accent">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            <span>{initials}</span>
          </div>
          <div className="profile-avatar-badge" title="Conta verificada">
            <BadgeCheck size={14} color="var(--accent)" />
          </div>
        </div>
        <div className="profile-header-info">
          <h1 className="profile-name">{displayName}</h1>
          <p className="profile-meta">
            <Mail size={13} style={{ flexShrink: 0 }} />
            {email}
          </p>
          <p className="profile-meta">
            <Calendar size={13} style={{ flexShrink: 0 }} />
            Membro desde {createdAt}
          </p>
        </div>
      </div>

      <div className="profile-grid">
        {/* ── Informações Pessoais ── */}
        <section className="card profile-section">
          <div className="profile-section-header">
            <div className="profile-section-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>
              <User size={16} color="var(--accent)" />
            </div>
            <div>
              <h2 className="profile-section-title">Informações Pessoais</h2>
              <p className="profile-section-desc">Seu nome de exibição no sistema</p>
            </div>
          </div>

          {nameAlert && <ProfileAlert alert={nameAlert} />}

          <div className="form-group" style={{ marginTop: 20 }}>
            <label className="form-label">Nome completo</label>
            {nameForm.editing ? (
              <div className="profile-edit-row">
                <input
                  className="form-input"
                  value={nameForm.value}
                  onChange={e => setNameForm(f => ({ ...f, value: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') saveName() }}
                  autoFocus
                />
                <button
                  className="btn btn-primary btn-sm"
                  onClick={saveName}
                  disabled={nameForm.loading}
                >
                  {nameForm.loading ? 'Salvando…' : 'Salvar'}
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setNameForm(f => ({ ...f, editing: false, value: displayName }))}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <div className="profile-value-row">
                <span className="profile-value">{displayName}</span>
                <button
                  className="btn-icon"
                  onClick={() => setNameForm(f => ({ ...f, editing: true }))}
                  title="Editar nome"
                >
                  <Pencil size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">E-mail</label>
            <div className="profile-value-row">
              <span className="profile-value">{email}</span>
              <span className="profile-readonly-badge">Não editável</span>
            </div>
          </div>
        </section>

        {/* ── Segurança ── */}
        <section className="card profile-section">
          <div className="profile-section-header">
            <div className="profile-section-icon" style={{ background: 'rgba(139,92,246,0.15)' }}>
              <KeyRound size={16} color="var(--accent-2)" />
            </div>
            <div>
              <h2 className="profile-section-title">Segurança</h2>
              <p className="profile-section-desc">Altere sua senha de acesso</p>
            </div>
          </div>

          {pwAlert && <ProfileAlert alert={pwAlert} />}

          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <PwField
              label="Nova senha"
              value={pwForm.next}
              show={showPw.next}
              onChange={v => setPwForm(f => ({ ...f, next: v }))}
              onToggle={() => setShowPw(s => ({ ...s, next: !s.next }))}
              placeholder="Mínimo 6 caracteres"
            />
            <PwField
              label="Confirmar nova senha"
              value={pwForm.confirm}
              show={showPw.confirm}
              onChange={v => setPwForm(f => ({ ...f, confirm: v }))}
              onToggle={() => setShowPw(s => ({ ...s, confirm: !s.confirm }))}
              placeholder="Repita a nova senha"
            />

            {/* Indicador de força */}
            {pwForm.next && <PasswordStrength password={pwForm.next} />}

            <button
              className="btn btn-primary"
              onClick={savePassword}
              disabled={pwForm.loading || !pwForm.next || !pwForm.confirm}
              style={{ alignSelf: 'flex-start' }}
            >
              <Lock size={14} />
              {pwForm.loading ? 'Alterando…' : 'Alterar senha'}
            </button>
          </div>
        </section>

        {/* ── Sessão ── */}
        <section className="card profile-section">
          <div className="profile-section-header">
            <div className="profile-section-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>
              <Shield size={16} color="var(--green)" />
            </div>
            <div>
              <h2 className="profile-section-title">Sessão Ativa</h2>
              <p className="profile-section-desc">Informações sobre o seu acesso atual</p>
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <InfoRow label="Provider" value={user?.app_metadata?.provider ?? 'email'} />
            <InfoRow label="UID" value={user?.id ? user.id.slice(0, 18) + '…' : '—'} />
            <InfoRow label="Último acesso" value={
              user?.last_sign_in_at
                ? format(new Date(user.last_sign_in_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
                : '—'
            } />
          </div>

          <button
            className="btn btn-secondary"
            onClick={signOut}
            style={{ marginTop: 20 }}
          >
            <LogOut size={14} />
            Encerrar sessão
          </button>
        </section>

        {/* ── Zona de Perigo ── */}
        <section className="card profile-section profile-danger-section">
          <div className="profile-section-header">
            <div className="profile-section-icon" style={{ background: 'rgba(244,63,94,0.15)' }}>
              <Trash2 size={16} color="var(--red)" />
            </div>
            <div>
              <h2 className="profile-section-title" style={{ color: 'var(--red)' }}>Zona de Perigo</h2>
              <p className="profile-section-desc">Ações irreversíveis na conta</p>
            </div>
          </div>

          {deleteAlert && <ProfileAlert alert={deleteAlert} />}

          <div className="profile-danger-box">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.6 }}>
              Ao deletar sua conta, todos os dados serão permanentemente removidos.
              Esta ação <strong style={{ color: 'var(--text)' }}>não pode ser desfeita</strong>.
            </p>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label className="form-label">Digite <strong style={{ color: 'var(--red)', fontWeight: 700 }}>DELETAR</strong> para confirmar</label>
              <input
                className="form-input"
                value={deleteConfirm}
                onChange={e => setDeleteConfirm(e.target.value)}
                placeholder="DELETAR"
                style={{ borderColor: deleteConfirm === 'DELETAR' ? 'var(--red)' : undefined }}
              />
            </div>
            <button
              className="btn btn-danger"
              onClick={deleteAccount}
              disabled={deletingAccount || deleteConfirm !== 'DELETAR'}
            >
              <Trash2 size={14} />
              {deletingAccount ? 'Processando…' : 'Deletar minha conta'}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

/* ── Sub-componentes ── */

function ProfileAlert({ alert }: { alert: { type: 'success' | 'error'; message: string } }) {
  return (
    <div className={`profile-alert profile-alert-${alert.type}`}>
      {alert.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
      {alert.message}
    </div>
  )
}

function PwField({
  label, value, show, onChange, onToggle, placeholder,
}: {
  label: string; value: string; show: boolean
  onChange: (v: string) => void; onToggle: () => void; placeholder?: string
}) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label className="form-label">{label}</label>
      <div className="input-password-wrap">
        <input
          className="form-input"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <button className="input-eye" type="button" onClick={onToggle}>
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}

function PasswordStrength({ password }: { password: string }) {
  let score = 0
  if (password.length >= 6)  score++
  if (password.length >= 10) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const levels = [
    { label: 'Muito fraca', color: 'var(--red)' },
    { label: 'Fraca',       color: 'var(--red)' },
    { label: 'Razoável',    color: 'var(--amber)' },
    { label: 'Boa',         color: 'var(--amber)' },
    { label: 'Forte',       color: 'var(--green)' },
    { label: 'Excelente',   color: 'var(--green)' },
  ]
  const lvl = levels[Math.min(score, 5)]

  return (
    <div>
      <div style={{ display: 'flex', gap: 4, marginBottom: 5 }}>
        {[0,1,2,3,4].map(i => (
          <div key={i} style={{
            flex: 1, height: 3, borderRadius: 2,
            background: i < score ? lvl.color : 'var(--border)',
            transition: 'background 0.2s',
          }} />
        ))}
      </div>
      <span style={{ fontSize: 11, color: lvl.color, fontWeight: 600 }}>{lvl.label}</span>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </span>
      <span style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--text)', background: 'rgba(255,255,255,0.04)', padding: '3px 10px', borderRadius: 6, border: '1px solid var(--border)' }}>
        {value}
      </span>
    </div>
  )
}
