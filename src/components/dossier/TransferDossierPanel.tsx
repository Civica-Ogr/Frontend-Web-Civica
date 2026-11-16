import React, { useState, useEffect, useId } from 'react';
import { Building, Send, AlertCircle } from 'lucide-react';
import { agentApi } from '../../api/agent.api';
import { Dossier, Organisation, ServiceAdministratif } from '../../types';

interface TransferDossierPanelProps {
  numeroSuivi: string;
  excludeServiceId?: number;
  currentServiceNom?: string;
  onSuccess: (updated: Dossier) => void;
  onCancel: () => void;
  className?: string;
}

export const TransferDossierPanel: React.FC<TransferDossierPanelProps> = ({
  numeroSuivi,
  excludeServiceId,
  currentServiceNom,
  onSuccess,
  onCancel,
  className = '',
}) => {
  const uid = useId();

  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState<boolean>(true);
  const [orgsError, setOrgsError] = useState<string | null>(null);

  const [selectedOrgId, setSelectedOrgId] = useState<number | null>(null);
  const [servicesCibles, setServicesCibles] = useState<ServiceAdministratif[]>([]);
  const [loadingServices, setLoadingServices] = useState<boolean>(false);
  const [servicesError, setServicesError] = useState<string | null>(null);

  const [selectedServiceCibleId, setSelectedServiceCibleId] = useState<number | null>(null);
  const [commentaire, setCommentaire] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOrgId(null);
    setServicesCibles([]);
    setSelectedServiceCibleId(null);
    setServicesError(null);
    setSubmitError(null);
    setCommentaire('');
  }, [numeroSuivi]);

  useEffect(() => {
    let active = true;
    setLoadingOrgs(true);
    setOrgsError(null);
    agentApi
      .getOrganisations()
      .then((orgs) => {
        if (active) {
          setOrganisations(orgs.filter((o) => o.actif !== false));
        }
      })
      .catch((err: any) => {
        if (active) {
          setOrgsError(
            err.response?.data?.message || 'Impossible de charger la liste des organisations.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingOrgs(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleOrgChange = async (orgId: number) => {
    setSelectedOrgId(orgId || null);
    setSelectedServiceCibleId(null);
    setServicesError(null);
    setSubmitError(null);

    if (!orgId) {
      setServicesCibles([]);
      return;
    }

    setLoadingServices(true);
    try {
      const services = await agentApi.getServicesByOrganisation(orgId);
      const disponibles = services.filter(
        (s) => s.actif !== false && (excludeServiceId == null || s.id !== excludeServiceId)
      );
      setServicesCibles(disponibles);
    } catch (err: any) {
      setServicesCibles([]);
      setServicesError(
        err.response?.data?.message || 'Erreur lors du chargement des services de cette organisation.'
      );
    } finally {
      setLoadingServices(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedServiceCibleId) {
      setSubmitError('Veuillez sélectionner un service administratif cible.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const updated = await agentApi.transfererDossier(numeroSuivi, {
        serviceCibleId: selectedServiceCibleId,
        commentaire: commentaire.trim() || 'Transfert pour examen de compétence administrative.',
      });
      onSuccess(updated);
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || 'Erreur lors du transfert du dossier.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
          <Building size={14} />
          Protocole de transfert inter-services (Invariant d'unicité active) :
        </span>
        {currentServiceNom && (
          <span className="text-[11px] text-slate-500">
            Actuel : <strong className="text-slate-700">{currentServiceNom}</strong>
          </span>
        )}
      </div>

      {orgsError && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{orgsError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${uid}-org`}
            className="text-[11px] font-semibold text-slate-600 block mb-1"
          >
            Organisation destinataire :
          </label>
          <select
            id={`${uid}-org`}
            value={selectedOrgId || ''}
            onChange={(e) => handleOrgChange(Number(e.target.value))}
            disabled={loadingOrgs}
            className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
          >
            <option value="">
              {loadingOrgs
                ? '-- Chargement des organisations... --'
                : '-- Choisir une administration --'}
            </option>
            {organisations.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nom}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${uid}-service`}
            className="text-[11px] font-semibold text-slate-600 block mb-1"
          >
            Service compétent cible :
          </label>
          <select
            id={`${uid}-service`}
            value={selectedServiceCibleId || ''}
            onChange={(e) => {
              const val = Number(e.target.value);
              setSelectedServiceCibleId(val || null);
              setSubmitError(null);
            }}
            disabled={!selectedOrgId || loadingServices || servicesCibles.length === 0}
            className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-500"
          >
            <option value="">
              {!selectedOrgId
                ? '-- Choisissez d’abord une organisation --'
                : loadingServices
                ? '-- Chargement des services... --'
                : servicesCibles.length === 0
                ? '-- Aucun autre service actif --'
                : `-- Choisir un service (${servicesCibles.length}) --`}
            </option>
            {servicesCibles.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom} ({s.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {servicesError && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{servicesError}</span>
        </div>
      )}

      {selectedOrgId && !loadingServices && !servicesError && servicesCibles.length === 0 && (
        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          Aucun autre service administratif actif n'est disponible dans cette organisation.
          Sélectionnez une autre organisation cible.
        </p>
      )}

      <input
        type="text"
        placeholder="Note de transmission ou motif du transfert..."
        value={commentaire}
        onChange={(e) => setCommentaire(e.target.value)}
        className="w-full text-xs p-2 rounded-lg border border-blue-300 bg-white"
      />

      {submitError && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-xs text-slate-600 font-semibold hover:text-slate-800"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting || !selectedServiceCibleId}
          className="px-4 py-1.5 bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow flex items-center gap-1.5"
        >
          <Send size={14} /> {submitting ? 'Transfert...' : 'Transférer la détention'}
        </button>
      </div>
    </div>
  );
};
