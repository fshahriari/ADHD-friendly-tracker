import React, { useState } from 'react';
import { Mail, Lock, LogIn, UserPlus, HardDrive } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { getDict, getDir } from '../lib/i18n';
import { Button, LanguageSwitcher, toast } from '../components/shared';

export default function AuthPage() {
  const { login, register, enterGuestMode } = useAuthStore();
  const language = useSettingsStore((s) => s.language) || 'fa';
  const d = getDict(language);
  const dir = getDir(language);
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isLogin) {
        await login(email, password);
        toast(d.auth.welcome);
      } else {
        if (password !== passwordConfirm) {
          toast(d.auth.passwordMismatch, 'warning');
          setLoading(false);
          return;
        }
        await register(email, password, passwordConfirm);
        toast(d.auth.registerSuccess);
      }
    } catch (err) {
      console.error(err);
      toast(err.message || d.auth.authError, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={dir} style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center', 
      minHeight: '100vh', width: '100vw', background: 'var(--bg-app)', padding: 20
    }}>
      <div className="surface" style={{
        width: '100%', maxWidth: 400, padding: 32, borderRadius: 24,
        display: 'flex', flexDirection: 'column', gap: 24,
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative Top Bar */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 6,
          background: 'linear-gradient(90deg, var(--color-primary-400), var(--color-primary-600))'
        }} />

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <LanguageSwitcher compact />
        </div>

        <div style={{ textAlign: 'center', marginTop: -8 }}>
          <div aria-hidden="true" style={{
            width: 64, height: 64, borderRadius: 20,
            background: 'rgba(var(--accent-glow-rgb), 0.1)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            margin: '0 auto 16px', color: 'var(--color-primary-400)'
          }}>
            {isLogin ? <LogIn size={32} /> : <UserPlus size={32} />}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>
            {isLogin ? d.auth.loginTitle : d.auth.registerTitle}
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
            {isLogin ? d.auth.loginSubtitle : d.auth.registerSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label htmlFor="auth-email" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>{d.auth.email}</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} aria-hidden="true" style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
              <input 
                id="auth-email"
                type="email" 
                autoComplete="email"
                className="input" 
                style={{ paddingLeft: 40, width: '100%', direction: 'ltr' }} 
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>{d.auth.password}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} aria-hidden="true" style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
              <input 
                id="auth-password"
                type="password" 
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                className="input" 
                style={{ paddingLeft: 40, width: '100%', direction: 'ltr' }} 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label htmlFor="auth-password-confirm" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>{d.auth.confirmPassword}</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} aria-hidden="true" style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
                <input 
                  id="auth-password-confirm"
                  type="password" 
                  autoComplete="new-password"
                  className="input" 
                  style={{ paddingLeft: 40, width: '100%', direction: 'ltr' }} 
                  placeholder="••••••••"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
            </div>
          )}

          <Button variant="primary" size="lg" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? d.auth.waiting : (isLogin ? d.auth.loginBtn : d.auth.registerBtn)}
          </Button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle, rgba(255,255,255,0.1))' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{d.or}</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle, rgba(255,255,255,0.1))' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button
            variant="secondary"
            size="lg"
            type="button"
            onClick={() => {
              enterGuestMode();
              toast(d.auth.guestToast);
            }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <HardDrive size={16} aria-hidden="true" />
            {d.auth.guestBtn}
          </Button>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center', margin: 0, lineHeight: 1.5 }}>
            {d.auth.guestNote}
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <button 
            type="button" 
            onClick={() => setIsLogin(!isLogin)}
            style={{ 
              background: 'none', border: 'none', color: 'var(--color-primary-400)',
              fontFamily: 'inherit', fontSize: '0.85rem', cursor: 'pointer',
              textDecoration: 'underline', textUnderlineOffset: 4
            }}
          >
            {isLogin ? d.auth.noAccount : d.auth.hasAccount}
          </button>
        </div>
      </div>
    </div>
  );
}
