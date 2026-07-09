import { Modal } from './Modal';

interface Props {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmDialog({ title, message, onConfirm, onCancel, confirmLabel = '确认', danger = false }: Props) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p style={{ fontSize: 14, marginBottom: 20 }}>{message}</p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button onClick={onCancel}
          style={{ padding: '7px 16px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', background: 'var(--color-surface)', fontSize: 13 }}>
          取消
        </button>
        <button onClick={onConfirm}
          style={{ padding: '7px 16px', border: 'none', borderRadius: 'var(--radius)', background: danger ? 'var(--color-red)' : 'var(--color-text)', color: '#fff', fontSize: 13 }}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
