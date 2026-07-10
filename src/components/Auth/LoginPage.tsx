import { useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim() || !password) {
      setError('请填写邮箱和密码');
      return;
    }

    setLoading(true);
    const result = isRegister ? await signUp(email, password) : await signIn(email, password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else if (isRegister) {
      setSuccess('注册成功！请查看邮箱确认链接，然后登录。');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>项目进度跟进</h1>
        <p className={styles.subtitle}>
          {isRegister ? '创建新账号' : '登录以查看你的项目'}
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="email">邮箱</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              autoFocus
              autoComplete="email"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}
          {success && <div className={styles.success}>{success}</div>}

          <button className={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? '处理中…' : isRegister ? '注册' : '登录'}
          </button>

          <div className={styles.divider}><span>或</span></div>

          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => { setIsRegister(!isRegister); setError(null); setSuccess(null); }}
          >
            {isRegister ? '已有账号？登录' : '没有账号？注册'}
          </button>
        </form>
      </div>
    </div>
  );
}
