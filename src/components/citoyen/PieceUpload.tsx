import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';

interface PieceUploadProps {
  onFileSelect: (intitule: string, file: File) => void;
  intituleParDefaut?: string;
  descriptionPiece?: string;
  obligatoire?: boolean;
  disabled?: boolean;
}

export const PieceUpload: React.FC<PieceUploadProps> = ({
  onFileSelect,
  intituleParDefaut = '',
  descriptionPiece = 'Format PDF, JPEG ou PNG (max 20 Mo)',
  obligatoire = false,
  disabled = false,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];

      // Vérification de la taille (20 Mo max)
      if (selected.size > 20 * 1024 * 1024) {
        setError('Le fichier dépasse la limite maximale autorisée de 20 Mo.');
        return;
      }

      setError(null);
      setFile(selected);
      onFileSelect(intituleParDefaut || selected.name, selected);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setError(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div className="flex justify-between items-start">
        <div>
          <label className="block text-sm font-semibold text-slate-800">
            {intituleParDefaut || 'Pièce justificative'}{' '}
            {obligatoire && <span className="text-rose-600">*</span>}
          </label>
          <p className="text-xs text-slate-500 mt-0.5">{descriptionPiece}</p>
        </div>
        {file && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <CheckCircle2 size={13} />
            Sélectionné
          </span>
        )}
      </div>

      {!file ? (
        <label
          className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
            disabled
              ? 'bg-slate-50 border-slate-200 cursor-not-allowed opacity-60'
              : 'border-slate-300 hover:border-blue-500 hover:bg-blue-50/30'
          }`}
        >
          <UploadCloud size={28} className="text-slate-400 mb-2" />
          <span className="text-xs font-semibold text-blue-900">
            Cliquez pour téléverser ou glissez un fichier ici
          </span>
          <span className="text-[11px] text-slate-400 mt-1">PDF, JPG, PNG jusqu'à 20 Mo</span>
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png"
            onChange={handleFileChange}
            disabled={disabled}
            className="hidden"
          />
        </label>
      ) : (
        <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-blue-100 text-blue-800 rounded-lg shrink-0">
              <FileText size={20} />
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-800 truncate">{file.name}</p>
              <p className="text-[11px] text-slate-500">
                {(file.size / (1024 * 1024)).toFixed(2)} Mo
              </p>
            </div>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              title="Supprimer la sélection"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-200">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
