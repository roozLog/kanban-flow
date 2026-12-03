import { useEffect, useState, type FormEvent } from 'react';
import { useRenameColumn } from '../hooks/useBoard';
import type { Column } from '../types/board';
import { CloseIcon } from './Icons';

interface RenameColumnModalProps {
  column: Column;
  onClose: () => void;
}

/** 컬럼 이름 변경 모달. 상태는 바꾸지 않는다. */
export function RenameColumnModal({ column, onClose }: RenameColumnModalProps) {
  const [title, setTitle] = useState(column.title);
  const renameColumn = useRenameColumn();

  // Esc로 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    if (trimmed === column.title) return onClose();
    renameColumn.mutate({ columnId: column.id, title: trimmed }, { onSuccess: onClose });
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal modal--sm" role="dialog" aria-modal="true" aria-label="컬럼 이름 변경" onSubmit={handleSubmit}>
        <div className="modal__head">
          <h2 className="modal__heading">컬럼 이름 변경</h2>
          <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="modal__body">
          <div className="modal__main">
            <div className="field">
              <label htmlFor="rename-column-title" className="field__label">
                컬럼 이름
              </label>
              <input
                id="rename-column-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onFocus={(e) => e.target.select()}
                autoFocus
                required
              />
            </div>
            {renameColumn.error && <p className="error-text">{renameColumn.error.message}</p>}
          </div>
        </div>

        <div className="modal__foot">
          <span />
          <div className="modal__foot-right">
            <button type="button" className="btn" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn btn--primary" disabled={renameColumn.isPending}>
              {renameColumn.isPending ? '저장 중…' : '저장'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
