import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export interface PasswordInputProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  enterKeyHint?: 'next' | 'done';
  describedBy?: string;
  hasError?: boolean;
  accent?: 'blue' | 'emerald';
}

/**
 * Champ mot de passe accessible avec bascule d'affichage / masquage (Eye / EyeOff)
 * et support natif des gestionnaires de mots de passe (autocomplete).
 */
export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  placeholder = '••••••••',
  required = true,
  minLength,
  enterKeyHint = 'done',
  describedBy,
  hasError = false,
  accent = 'blue',
}) => {
  const [visible, setVisible] = useState(false);

  const ringClass =
    accent === 'emerald'
      ? 'focus:border-emerald-600 focus:ring-emerald-600/20'
      : 'focus:border-blue-600 focus:ring-blue-600/20';

  const iconFocusClass =
    accent === 'emerald'
      ? 'group-focus-within:text-emerald-600'
      : 'group-focus-within:text-blue-700';

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
      >
        {label}
      </label>
      <div className="relative group">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 transition-colors ${iconFocusClass}`}
        >
          <Lock size={16} />
        </span>

        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full min-h-[46px] pl-10 pr-12 py-2.5 rounded-xl border bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4 ${
            hasError ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'
          } ${ringClass}`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          title={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          className="absolute inset-y-1 right-1 flex items-center justify-center w-10 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
};
