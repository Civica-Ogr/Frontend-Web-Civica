import React, { useEffect, useId, useRef, useState } from 'react';
import { adminApi } from '../api/admin.api';
import {
  AdminDashboardStatsDto,
  UtilisateurAdminDto,
  Organisation,
  OrganisationType,
  ServiceAdministratif,
  Demarche,
  Role,
} from '../types';
import { DashboardLayout, SidebarNavItem } from '../components/common/DashboardLayout';
import { TreasuryFourEyesPanel } from '../components/finance/TreasuryFourEyesPanel';
import { getRoleBadgeLabel } from '../utils/roles';
import {
  Building,
  Layers,
  Users,
  BookOpen,
  PlusCircle,
  Search,
  CheckCircle,
  XCircle,
  RefreshCw,
  PieChart,
  Edit3,
  Trash2,
  AlertTriangle,
  Landmark,
  Mail,
  Phone,
  UserCheck,
  X,
} from 'lucide-react';
import { CivicaLogoIcon } from '../components/ia/CivicaLogoIcon';
import { AiAuditHistoryPanel } from '../components/ia/AiAuditHistoryPanel';

type AdminTab = 'OVERVIEW' | 'ORGS' | 'DEMARCHES' | 'USERS' | 'FINANCE' | 'IA';

const DEFAULT_ORG_TYPE_OPTIONS = [
  { value: 'MINISTERE', label: 'Ministère' },
  { value: 'POLICE_ETAT', label: "Police d'État / Sûreté Nationale" },
  { value: 'COLLECTIVITE_TERRITORIALE', label: 'Collectivité Territoriale / Mairie' },
  { value: 'JUSTICE', label: 'Juridiction / Tribunal' },
  { value: 'AUTRE', label: 'Autre institution' },
] as const;

const buildOrgTypeSlug = (raw: string): string =>
  raw
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 50);

type DeleteTarget =
  | { kind: 'ORG'; id: number; label: string; detail: string }
  | { kind: 'ORG_TYPE'; id: number; label: string; detail: string }
  | { kind: 'SERVICE'; id: number; label: string; detail: string }
  | { kind: 'DEMARCHE'; id: number; label: string; detail: string };

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [stats, setStats] = useState<AdminDashboardStatsDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Utilisateurs
  const [users, setUsers] = useState<UtilisateurAdminDto[]>([]);
  const [userSearch, setUserSearch] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');
  const [showCreateUserModal, setShowCreateUserModal] = useState<boolean>(false);
  const [newUser, setNewUser] = useState<{
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    motDePasse: string;
    role: Role;
    serviceId?: number;
    organisationId?: number;
  }>({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    motDePasse: '',
    role: 'ROLE_AGENT',
  });

  // Edition utilisateur (Rôle / Service / Organisation)
  const [editingUser, setEditingUser] = useState<UtilisateurAdminDto | null>(null);
  const [editRole, setEditRole] = useState<Role>('ROLE_AGENT');
  const [editServiceId, setEditServiceId] = useState<number>(0);
  const [editOrgId, setEditOrgId] = useState<number>(0);

  // Organisations & Services
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [organisationTypes, setOrganisationTypes] = useState<OrganisationType[]>([]);
  const [allServices, setAllServices] = useState<ServiceAdministratif[]>([]);
  const [newOrgType, setNewOrgType] = useState({ libelle: '', code: '', description: '' });
  const [orgTypeCodeTouched, setOrgTypeCodeTouched] = useState<boolean>(false);
  const [orgTypeLibelleTouched, setOrgTypeLibelleTouched] = useState<boolean>(false);
  const [orgTypeFormError, setOrgTypeFormError] = useState<string | null>(null);
  const [creatingOrgType, setCreatingOrgType] = useState<boolean>(false);
  const [editingOrgType, setEditingOrgType] = useState<OrganisationType | null>(null);
  const [editOrgTypeForm, setEditOrgTypeForm] = useState({ libelle: '', description: '', actif: true });
  const [savingOrgType, setSavingOrgType] = useState<boolean>(false);
  const editOrgTypeDialogRef = useRef<HTMLDialogElement | null>(null);
  const orgTypeLibelleInputRef = useRef<HTMLInputElement | null>(null);
  const orgTypesSectionTitleId = useId();
  const orgTypesFormTitleId = useId();
  const orgTypeLibelleInputId = useId();
  const orgTypeLibelleErrorId = useId();
  const orgTypeCodeInputId = useId();
  const orgTypeCodeHintId = useId();
  const orgTypeDescInputId = useId();
  const editOrgTypeTitleId = useId();
  const editOrgTypeLibelleInputId = useId();
  const editOrgTypeDescInputId = useId();
  const editOrgTypeActifInputId = useId();
  const [showCreateOrgModal, setShowCreateOrgModal] = useState<boolean>(false);
  const createOrgDialogRef = useRef<HTMLDialogElement | null>(null);
  const respEmailInputRef = useRef<HTMLInputElement | null>(null);
  const createOrgTitleId = useId();
  const orgCodeInputId = useId();
  const orgNomInputId = useId();
  const orgTypeSelectId = useId();
  const orgRespEmailInputId = useId();
  const orgRespHintId = useId();
  const orgRespErrorId = useId();
  const [newOrg, setNewOrg] = useState({
    code: '',
    nom: '',
    typeOrganisation: 'MINISTERE',
    responsableEmail: '',
  });
  const [creatingOrg, setCreatingOrg] = useState<boolean>(false);
  const [respLookupLoading, setRespLookupLoading] = useState<boolean>(false);
  const [respLookupResult, setRespLookupResult] = useState<UtilisateurAdminDto | null>(null);
  const [respLookupError, setRespLookupError] = useState<string | null>(null);
  const [respEmailBlurred, setRespEmailBlurred] = useState<boolean>(false);
  const [editingOrg, setEditingOrg] = useState<Organisation | null>(null);
  const [editOrgForm, setEditOrgForm] = useState({ code: '', nom: '', typeOrganisation: 'MINISTERE', actif: true });

  const [showCreateServiceModal, setShowCreateServiceModal] = useState<boolean>(false);
  const [newService, setNewService] = useState<{ organisationId: number; code: string; nom: string }>({
    organisationId: 0,
    code: '',
    nom: '',
  });
  const [editingService, setEditingService] = useState<ServiceAdministratif | null>(null);
  const [editServiceForm, setEditServiceForm] = useState<{
    organisationId: number;
    code: string;
    nom: string;
    actif: boolean;
  }>({ organisationId: 0, code: '', nom: '', actif: true });

  // Démarches
  const [demarches, setDemarches] = useState<Demarche[]>([]);
  const [showCreateDemarcheModal, setShowCreateDemarcheModal] = useState<boolean>(false);
  const [newDemarche, setNewDemarche] = useState({
    code: '',
    titre: '',
    description: '',
    delaiIndicatifJours: 7,
  });
  const [editingDemarche, setEditingDemarche] = useState<Demarche | null>(null);
  const [editDemarcheForm, setEditDemarcheForm] = useState({
    code: '',
    titre: '',
    description: '',
    delaiIndicatifJours: 7,
    actif: true,
  });

  // Confirmation suppression & feedback
  const [deletingTarget, setDeletingTarget] = useState<DeleteTarget | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [s, u, o, ot, sv, d] = await Promise.all([
        adminApi.getStats(),
        adminApi.getAllUsers(),
        adminApi.getOrganisations(),
        adminApi.getOrganisationTypes(),
        adminApi.getServices(),
        adminApi.getDemarches(),
      ]);
      setStats(s);
      setUsers(u);
      setOrganisations(o);
      setOrganisationTypes(ot);
      setAllServices(sv);
      setDemarches(d);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors du chargement des données d’administration.',
      });
    } finally {
      setLoading(false);
    }
  };

  // 1. Utilisateurs
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    if (newUser.role === 'ROLE_RESPONSABLE' && !newUser.organisationId) {
      setModalError("Un responsable doit obligatoirement être rattaché à une organisation.");
      return;
    }
    if ((newUser.role === 'ROLE_AGENT' || newUser.role === 'ROLE_SOUS_RESPONSABLE') && !newUser.serviceId) {
      setModalError('Veuillez sélectionner un service administratif pour ce compte.');
      return;
    }
    try {
      await adminApi.createUser({
        ...newUser,
        serviceId:
          newUser.role === 'ROLE_AGENT' || newUser.role === 'ROLE_SOUS_RESPONSABLE'
            ? Number(newUser.serviceId)
            : undefined,
        organisationId:
          newUser.role === 'ROLE_RESPONSABLE' ? Number(newUser.organisationId) : undefined,
      });
      setFeedback({ type: 'success', text: `Compte utilisateur ${newUser.email} créé avec succès.` });
      setShowCreateUserModal(false);
      setNewUser({ nom: '', prenom: '', email: '', telephone: '', motDePasse: '', role: 'ROLE_AGENT' });
      const [u, s] = await Promise.all([adminApi.getAllUsers(), adminApi.getStats()]);
      setUsers(u);
      setStats(s);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur lors de la création.');
    }
  };

  const openEditUserModal = (u: UtilisateurAdminDto) => {
    setModalError(null);
    setEditingUser(u);
    setEditRole(u.role);
    setEditServiceId(u.serviceId || 0);
    setEditOrgId(u.organisationId || 0);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setModalError(null);
    if (editRole === 'ROLE_RESPONSABLE' && !editOrgId) {
      setModalError("Un responsable doit obligatoirement être rattaché à une organisation.");
      return;
    }
    if ((editRole === 'ROLE_AGENT' || editRole === 'ROLE_SOUS_RESPONSABLE') && !editServiceId) {
      setModalError('Veuillez sélectionner un service administratif.');
      return;
    }
    try {
      const updated = await adminApi.updateUser(editingUser.id, {
        role: editRole,
        serviceId: editRole === 'ROLE_AGENT' || editRole === 'ROLE_SOUS_RESPONSABLE' ? editServiceId : 0,
        organisationId: editRole === 'ROLE_RESPONSABLE' ? editOrgId : 0,
      });
      setUsers(users.map((u) => (u.id === editingUser.id ? updated : u)));
      setEditingUser(null);
      setFeedback({
        type: 'success',
        text: `Affectation et rôle de ${updated.prenom} ${updated.nom} mis à jour.`,
      });
      const s = await adminApi.getStats();
      setStats(s);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur lors de la mise à jour.');
    }
  };

  const handleToggleUserStatus = async (userId: number) => {
    try {
      const updated = await adminApi.toggleUserStatus(userId);
      setUsers(users.map((u) => (u.id === userId ? updated : u)));
      setFeedback({ type: 'success', text: `Statut utilisateur mis à jour.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Erreur lors de la mise à jour du statut.' });
    }
  };

  const getOrgTypeLabel = (typeCode: string): string => {
    const normalized = typeCode.trim().toUpperCase();
    return (
      organisationTypes.find((t) => t.code.toUpperCase() === normalized)?.libelle ||
      DEFAULT_ORG_TYPE_OPTIONS.find((opt) => opt.value === normalized)?.label ||
      typeCode
    );
  };

  const activeOrgTypeOptions = (() => {
    const activeFromDb = organisationTypes
      .filter((t) => t.actif)
      .map((t) => ({ value: t.code, label: t.libelle }));
    if (organisationTypes.length > 0 && activeFromDb.length > 0) {
      return activeFromDb;
    }
    return DEFAULT_ORG_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }));
  })();

  useEffect(() => {
    const dialog = editOrgTypeDialogRef.current;
    if (!dialog) return;
    if (editingOrgType) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [editingOrgType]);

  const handleCreateOrgType = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrgTypeLibelleTouched(true);
    setOrgTypeFormError(null);
    const trimmedLibelle = newOrgType.libelle.trim();
    if (!trimmedLibelle) {
      setOrgTypeFormError("Veuillez saisir le libellé du nouveau type d'organisation.");
      orgTypeLibelleInputRef.current?.focus();
      return;
    }
    const candidateCode = (newOrgType.code.trim() || buildOrgTypeSlug(trimmedLibelle)).trim();
    if (!candidateCode) {
      setOrgTypeFormError('Le code technique doit contenir au moins une lettre ou un chiffre.');
      orgTypeLibelleInputRef.current?.focus();
      return;
    }

    setCreatingOrgType(true);
    try {
      const created = await adminApi.createOrganisationType({
        libelle: trimmedLibelle,
        code: newOrgType.code.trim() ? candidateCode : undefined,
        description: newOrgType.description.trim() || undefined,
      });
      setOrganisationTypes((prev) =>
        [...prev, created].sort((a, b) => a.libelle.localeCompare(b.libelle, 'fr'))
      );
      setNewOrgType({ libelle: '', code: '', description: '' });
      setOrgTypeCodeTouched(false);
      setOrgTypeLibelleTouched(false);
      setFeedback({
        type: 'success',
        text: `Type d'organisation « ${created.libelle} » (${created.code}) ajouté avec succès.`,
      });
    } catch (err: any) {
      setOrgTypeFormError(
        err.response?.data?.message || "Erreur lors de l'ajout du type d'organisation."
      );
    } finally {
      setCreatingOrgType(false);
    }
  };

  const openEditOrgTypeModal = (orgType: OrganisationType) => {
    setModalError(null);
    setEditingOrgType(orgType);
    setEditOrgTypeForm({
      libelle: orgType.libelle,
      description: orgType.description || '',
      actif: orgType.actif,
    });
  };

  const closeEditOrgTypeModal = () => {
    if (editOrgTypeDialogRef.current) {
      editOrgTypeDialogRef.current.returnValue = '';
    }
    setEditingOrgType(null);
    setModalError(null);
  };

  const handleUpdateOrgType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrgType) return;
    setModalError(null);
    if (!editOrgTypeForm.libelle.trim()) {
      setModalError('Le libellé du type est obligatoire.');
      return;
    }
    setSavingOrgType(true);
    try {
      const updated = await adminApi.updateOrganisationType(editingOrgType.id, {
        libelle: editOrgTypeForm.libelle.trim(),
        description: editOrgTypeForm.description.trim() || undefined,
        actif: editOrgTypeForm.actif,
      });
      setOrganisationTypes((prev) =>
        prev
          .map((t) => (t.id === updated.id ? updated : t))
          .sort((a, b) => a.libelle.localeCompare(b.libelle, 'fr'))
      );
      closeEditOrgTypeModal();
      setFeedback({ type: 'success', text: `Type « ${updated.libelle} » mis à jour.` });
    } catch (err: any) {
      setModalError(
        err.response?.data?.message || "Erreur lors de la modification du type d'organisation."
      );
    } finally {
      setSavingOrgType(false);
    }
  };

  const handleToggleOrgTypeStatus = async (id: number) => {
    try {
      const updated = await adminApi.toggleOrganisationTypeStatus(id);
      setOrganisationTypes((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setFeedback({
        type: 'success',
        text: `Type « ${updated.libelle} » ${updated.actif ? 'activé' : 'désactivé'}.`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text:
          err.response?.data?.message ||
          "Erreur lors du changement de statut du type d'organisation.",
      });
    }
  };

  useEffect(() => {
    const dialog = createOrgDialogRef.current;
    if (!dialog) return;
    if (showCreateOrgModal) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [showCreateOrgModal]);

  const resetCreateOrgForm = () => {
    setNewOrg({
      code: '',
      nom: '',
      typeOrganisation: activeOrgTypeOptions[0]?.value || 'MINISTERE',
      responsableEmail: '',
    });
    setRespLookupResult(null);
    setRespLookupError(null);
    setRespEmailBlurred(false);
    setModalError(null);
  };

  const openCreateOrgModal = () => {
    resetCreateOrgForm();
    setShowCreateOrgModal(true);
  };

  const closeCreateOrgModal = () => {
    if (createOrgDialogRef.current) {
      createOrgDialogRef.current.returnValue = '';
    }
    setShowCreateOrgModal(false);
    resetCreateOrgForm();
  };

  const isEmailFormatValid = (val: string): boolean => {
    const trimmed = val.trim();
    if (!trimmed) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  };

  const getResponsableIneligibilityReason = (u: UtilisateurAdminDto): string | null => {
    if (!u.actif) {
      return 'Ce compte CIVICA est désactivé et ne peut pas être nommé responsable.';
    }
    if (u.role === 'ROLE_SUPER_ADMIN') {
      return 'Un Administrateur Principal ne peut pas être nommé responsable d’organisation.';
    }
    if (u.role === 'ROLE_RESPONSABLE' && u.organisationNom) {
      return `Cet utilisateur est déjà Responsable de l'organisation « ${u.organisationNom} ».`;
    }
    return null;
  };

  const handleLookupResponsable = async () => {
    const email = newOrg.responsableEmail.trim();
    setRespEmailBlurred(true);
    setModalError(null);
    setRespLookupResult(null);
    setRespLookupError(null);

    if (!email) {
      setRespLookupError('Veuillez saisir une adresse email avant de lancer la recherche.');
      respEmailInputRef.current?.focus();
      return;
    }
    if (!isEmailFormatValid(email)) {
      setRespLookupError('Veuillez saisir une adresse email valide (ex: prenom.nom@domaine.cm).');
      respEmailInputRef.current?.focus();
      return;
    }

    setRespLookupLoading(true);
    try {
      const found = await adminApi.lookupUserByEmail(email);
      setRespLookupResult(found);
    } catch (err: any) {
      setRespLookupError(
        err.response?.data?.message ||
          `Aucun compte CIVICA trouvé pour l'adresse email « ${email} ».`
      );
    } finally {
      setRespLookupLoading(false);
    }
  };

  // 2. Organisations & Services
  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const trimmedEmail = newOrg.responsableEmail.trim();
    if (trimmedEmail && !isEmailFormatValid(trimmedEmail)) {
      setRespEmailBlurred(true);
      setRespLookupError('Veuillez saisir une adresse email valide (ex: prenom.nom@domaine.cm).');
      respEmailInputRef.current?.focus();
      return;
    }

    if (respLookupResult) {
      const ineligibility = getResponsableIneligibilityReason(respLookupResult);
      if (ineligibility) {
        setModalError(ineligibility);
        respEmailInputRef.current?.focus();
        return;
      }
    }

    setCreatingOrg(true);
    try {
      await adminApi.createOrganisation({
        code: newOrg.code,
        nom: newOrg.nom,
        typeOrganisation: newOrg.typeOrganisation,
        ...(trimmedEmail ? { responsableEmail: trimmedEmail } : {}),
      });
      setFeedback({
        type: 'success',
        text: trimmedEmail
          ? `Organisation « ${newOrg.nom} » créée avec succès. Le responsable (${trimmedEmail}) a été nommé et informé par email.`
          : `Organisation « ${newOrg.nom} » créée avec succès.`,
      });
      closeCreateOrgModal();
      const [o, u, s] = await Promise.all([
        adminApi.getOrganisations(),
        adminApi.getAllUsers(),
        adminApi.getStats(),
      ]);
      setOrganisations(o);
      setUsers(u);
      setStats(s);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur création organisation.');
    } finally {
      setCreatingOrg(false);
    }
  };

  const openEditOrgModal = (org: Organisation) => {
    setModalError(null);
    setEditingOrg(org);
    setEditOrgForm({
      code: org.code,
      nom: org.nom,
      typeOrganisation: org.typeOrganisation,
      actif: org.actif,
    });
  };

  const handleUpdateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrg) return;
    setModalError(null);
    try {
      const updated = await adminApi.updateOrganisation(editingOrg.id, editOrgForm);
      setOrganisations(organisations.map((o) => (o.id === editingOrg.id ? updated : o)));
      const [sv, s] = await Promise.all([adminApi.getServices(), adminApi.getStats()]);
      setAllServices(sv);
      setStats(s);
      setEditingOrg(null);
      setFeedback({ type: 'success', text: `Organisation « ${updated.nom} » mise à jour.` });
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur lors de la modification de l’organisation.');
    }
  };

  const handleToggleOrg = async (id: number) => {
    try {
      const updated = await adminApi.toggleOrganisationStatus(id);
      setOrganisations(organisations.map((o) => (o.id === id ? updated : o)));
      setStats(await adminApi.getStats());
      setFeedback({ type: 'success', text: 'Statut de l’organisation modifié.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur activation/désactivation de l’organisation.',
      });
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    if (!newService.organisationId) {
      setModalError('Veuillez sélectionner une organisation.');
      return;
    }
    try {
      await adminApi.createService(newService);
      setFeedback({ type: 'success', text: `Service administratif créé avec succès.` });
      setShowCreateServiceModal(false);
      setNewService({ organisationId: 0, code: '', nom: '' });
      const [sv, s] = await Promise.all([adminApi.getServices(), adminApi.getStats()]);
      setAllServices(sv);
      setStats(s);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur création service.');
    }
  };

  const openEditServiceModal = (service: ServiceAdministratif) => {
    setModalError(null);
    setEditingService(service);
    setEditServiceForm({
      organisationId: service.organisationId || 0,
      code: service.code,
      nom: service.nom,
      actif: service.actif !== false,
    });
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setModalError(null);
    try {
      const updated = await adminApi.updateService(editingService.id, {
        organisationId: editServiceForm.organisationId || undefined,
        code: editServiceForm.code,
        nom: editServiceForm.nom,
        actif: editServiceForm.actif,
      });
      setAllServices(allServices.map((s) => (s.id === editingService.id ? updated : s)));
      setStats(await adminApi.getStats());
      setEditingService(null);
      setFeedback({ type: 'success', text: `Service « ${updated.nom} » mis à jour.` });
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur modification service.');
    }
  };

  const handleToggleService = async (id: number) => {
    try {
      const updated = await adminApi.toggleServiceStatus(id);
      setAllServices(allServices.map((s) => (s.id === id ? updated : s)));
      setStats(await adminApi.getStats());
      setFeedback({ type: 'success', text: 'Statut du service modifié.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur modification statut service.',
      });
    }
  };

  // 3. Démarches
  const handleCreateDemarche = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    try {
      await adminApi.createDemarche(newDemarche);
      setFeedback({ type: 'success', text: `Démarche « ${newDemarche.titre} » ajoutée au catalogue.` });
      setShowCreateDemarcheModal(false);
      setNewDemarche({ code: '', titre: '', description: '', delaiIndicatifJours: 7 });
      const [d, s] = await Promise.all([adminApi.getDemarches(), adminApi.getStats()]);
      setDemarches(d);
      setStats(s);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur création démarche.');
    }
  };

  const openEditDemarcheModal = (demarche: Demarche) => {
    setModalError(null);
    setEditingDemarche(demarche);
    setEditDemarcheForm({
      code: demarche.code,
      titre: demarche.titre,
      description: demarche.description || '',
      delaiIndicatifJours: demarche.delaiIndicatifJours || 7,
      actif: demarche.actif,
    });
  };

  const handleUpdateDemarche = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDemarche?.id) return;
    setModalError(null);
    try {
      const updated = await adminApi.updateDemarche(editingDemarche.id, editDemarcheForm);
      setDemarches(demarches.map((d) => (d.id === editingDemarche.id ? updated : d)));
      setStats(await adminApi.getStats());
      setEditingDemarche(null);
      setFeedback({ type: 'success', text: `Démarche « ${updated.titre} » mise à jour.` });
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Erreur modification démarche.');
    }
  };

  const handleToggleDemarche = async (id?: number) => {
    if (!id) return;
    try {
      const updated = await adminApi.toggleDemarcheStatus(id);
      setDemarches(demarches.map((d) => (d.id === id ? updated : d)));
      setStats(await adminApi.getStats());
      setFeedback({ type: 'success', text: 'Statut de la démarche modifié.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur modification statut démarche.',
      });
    }
  };

  // 4. Suppression (Organisation / Service / Démarche)
  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    const target = deletingTarget;
    setDeletingTarget(null);
    try {
      if (target.kind === 'ORG') {
        await adminApi.deleteOrganisation(target.id);
        setOrganisations(organisations.filter((o) => o.id !== target.id));
        setFeedback({ type: 'success', text: `Organisation « ${target.label} » supprimée.` });
      } else if (target.kind === 'ORG_TYPE') {
        await adminApi.deleteOrganisationType(target.id);
        setOrganisationTypes((prev) => prev.filter((t) => t.id !== target.id));
        setFeedback({ type: 'success', text: `Type d'organisation « ${target.label} » supprimé.` });
      } else if (target.kind === 'SERVICE') {
        await adminApi.deleteService(target.id);
        setAllServices(allServices.filter((s) => s.id !== target.id));
        setFeedback({ type: 'success', text: `Service « ${target.label} » supprimé.` });
      } else {
        await adminApi.deleteDemarche(target.id);
        setDemarches(demarches.filter((d) => d.id !== target.id));
        setFeedback({ type: 'success', text: `Démarche « ${target.label} » supprimée.` });
      }
      setStats(await adminApi.getStats());
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Suppression impossible.',
      });
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    const q = userSearch.toLowerCase();
    const matchesQ =
      !q ||
      u.nom.toLowerCase().includes(q) ||
      u.prenom.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.serviceNom && u.serviceNom.toLowerCase().includes(q)) ||
      (u.organisationNom && u.organisationNom.toLowerCase().includes(q));
    return matchesRole && matchesQ;
  });

  const renderAffiliationSelectors = ({
    role,
    onRoleChange,
    serviceId,
    onServiceChange,
    organisationId,
    onOrganisationChange,
    excludeUserId,
  }: {
    role: Role;
    onRoleChange: (nextRole: Role) => void;
    serviceId?: number;
    onServiceChange: (nextServiceId?: number) => void;
    organisationId?: number;
    onOrganisationChange: (nextOrgId?: number) => void;
    excludeUserId?: number;
  }) => {
    const isResponsableRole = role === 'ROLE_RESPONSABLE';
    const isServiceRole = role === 'ROLE_AGENT' || role === 'ROLE_SOUS_RESPONSABLE';

    return (
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">Rôle d'habilitation :</label>
          <select
            value={role}
            onChange={(e) => onRoleChange(e.target.value as Role)}
            className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
          >
            <option value="ROLE_AGENT">Agent Administratif (Service)</option>
            <option value="ROLE_SOUS_RESPONSABLE">Sous-Responsable de Service (1 max / service)</option>
            <option value="ROLE_RESPONSABLE">Responsable d'Organisation (1 max / org)</option>
            <option value="ROLE_SUPER_ADMIN">Super-Administrateur</option>
            <option value="ROLE_CITOYEN">Citoyen</option>
          </select>
        </div>

        {isResponsableRole && (
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              Organisation pilotée (1 Responsable max par organisation) :
            </label>
            <select
              value={organisationId || ''}
              onChange={(e) => onOrganisationChange(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
            >
              <option value="">-- Sélectionner une organisation --</option>
              {organisations.map((org) => {
                const holder = users.find(
                  (u) =>
                    u.role === 'ROLE_RESPONSABLE' &&
                    u.organisationId === org.id &&
                    u.id !== excludeUserId
                );
                return (
                  <option key={org.id} value={org.id}>
                    {org.nom} ({org.code})
                    {holder ? ` — Responsable : ${holder.prenom} ${holder.nom}` : ' — Disponible'}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {isServiceRole && (
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              {role === 'ROLE_SOUS_RESPONSABLE'
                ? 'Service supervisé (1 Sous-Responsable max par service) :'
                : "Service d'affectation (plusieurs agents autorisés) :"}
            </label>
            <select
              value={serviceId || ''}
              onChange={(e) => onServiceChange(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
            >
              <option value="">-- Sélectionner un service --</option>
              {allServices.map((s) => {
                const holder =
                  role === 'ROLE_SOUS_RESPONSABLE'
                    ? users.find(
                        (u) =>
                          u.role === 'ROLE_SOUS_RESPONSABLE' &&
                          u.serviceId === s.id &&
                          u.id !== excludeUserId
                      )
                    : undefined;
                return (
                  <option key={s.id} value={s.id}>
                    {s.nom} ({s.organisationNom})
                    {holder ? ` — Sous-Resp : ${holder.prenom} ${holder.nom}` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {!isResponsableRole && !isServiceRole && (
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
            Ce rôle n'est rattaché ni à une organisation ni à un service administratif spécifique.
          </div>
        )}
      </div>
    );
  };

  const navItems: SidebarNavItem[] = [
    { id: 'OVERVIEW', label: 'Vue Globale & KPIs', icon: PieChart },
    {
      id: 'ORGS',
      label: 'Organisations & Services',
      icon: Building,
      badge: organisations.length,
      badgeVariant: 'cyan',
    },
    {
      id: 'DEMARCHES',
      label: 'Catalogue Démarches',
      icon: BookOpen,
      badge: demarches.length,
      badgeVariant: 'emerald',
    },
    { id: 'USERS', label: 'Comptes Utilisateurs', icon: Users, badge: users.length, badgeVariant: 'indigo' },
    { id: 'FINANCE', label: 'Trésorerie & Retraits', icon: Landmark, badgeVariant: 'emerald' },
    { id: 'IA', label: 'Civica IA & Audit', icon: CivicaLogoIcon, badgeVariant: 'indigo' },
  ];

  return (
    <DashboardLayout
      title="Administration & Paramétrage Global CIVICA"
      subtitle="Création et gestion des organisations publiques, des services administratifs, du catalogue des démarches et des comptes."
      badgeLabel="Espace Administrateur Principal"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(id) => setActiveTab(id as AdminTab)}
      headerActions={
        <button
          onClick={loadAllData}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/10 transition-colors flex items-center gap-2"
        >
          <RefreshCw size={14} /> Rafraîchir tout
        </button>
      }
    >
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600">
            ✕
          </button>
        </div>
      )}

      {loading && !stats ? (
        <div className="min-h-[45vh] flex flex-col items-center justify-center space-y-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-medium">Chargement de la console d'administration...</p>
        </div>
      ) : (
        <>
          {/* 1. VUE GLOBALE */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-slate-400 font-bold uppercase">Organisations</span>
                  <div className="text-2xl font-black text-blue-900">{stats?.totalOrganisations || 0}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold">
                    {stats?.organisationsActives || 0} active(s)
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-slate-400 font-bold uppercase">Services</span>
                  <div className="text-2xl font-black text-indigo-900">{stats?.totalServices || 0}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold">
                    {stats?.servicesActifs || 0} actif(s)
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-slate-400 font-bold uppercase">Démarches</span>
                  <div className="text-2xl font-black text-teal-800">{stats?.totalDemarches || 0}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold">
                    {stats?.demarchesActives || 0} active(s)
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-slate-400 font-bold uppercase">Responsables</span>
                  <div className="text-2xl font-black text-amber-700">{stats?.totalResponsables || 0}</div>
                  <div className="text-[11px] text-indigo-700 font-semibold">
                    {stats?.totalSousResponsables || 0} sous-resp. service
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-slate-400 font-bold uppercase">Agents État</span>
                  <div className="text-2xl font-black text-emerald-700">{stats?.totalAgents || 0}</div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-slate-400 font-bold uppercase">Citoyens</span>
                  <div className="text-2xl font-black text-slate-900">{stats?.totalCitoyens || 0}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Building size={16} className="text-blue-900" />
                    Organisations par Catégorie Institutionnelle
                  </h3>
                  {stats?.organisationsParType && Object.keys(stats.organisationsParType).length > 0 ? (
                    <div className="space-y-3">
                      {Object.entries(stats.organisationsParType).map(([typeCode, count]) => (
                        <div key={typeCode} className="flex items-center justify-between text-xs">
                          <span className="text-slate-700 font-medium">{getOrgTypeLabel(typeCode)}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-900 font-bold">
                            {count}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Aucune organisation enregistrée pour le moment.</p>
                  )}
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Building size={16} className="text-indigo-900" />
                    Services Opérationnels par Organisation
                  </h3>
                  {stats?.servicesParOrganisation && Object.keys(stats.servicesParOrganisation).length > 0 ? (
                    <div className="space-y-3">
                      {Object.entries(stats.servicesParOrganisation).map(([orgNom, count]) => (
                        <div key={orgNom} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-slate-700">{orgNom}</span>
                            <span className="font-bold text-blue-900">{count} service(s)</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-900 h-full rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  stats.totalServices > 0 ? (count / stats.totalServices) * 100 : 0
                                )}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Aucune organisation configurée pour le moment.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. GESTION DES UTILISATEURS */}
          {activeTab === 'USERS' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-1 items-center gap-3 flex-wrap">
                  <div className="relative flex-1 min-w-[200px] max-w-md">
                    <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Rechercher par nom, email, service..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="p-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="ALL">Tous les rôles</option>
                    <option value="ROLE_AGENT">Agents</option>
                    <option value="ROLE_SOUS_RESPONSABLE">Sous-Responsables</option>
                    <option value="ROLE_RESPONSABLE">Responsables d'Organisation</option>
                    <option value="ROLE_SUPER_ADMIN">Administrateurs</option>
                    <option value="ROLE_CITOYEN">Citoyens</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setModalError(null);
                    setShowCreateUserModal(true);
                  }}
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm shrink-0"
                >
                  <PlusCircle size={16} /> Créer un Utilisateur
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-400 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Utilisateur</th>
                      <th className="py-3 px-4">Rôle</th>
                      <th className="py-3 px-4">Service & Institution</th>
                      <th className="py-3 px-4">Téléphone</th>
                      <th className="py-3 px-4">Statut</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            {u.prenom} {u.nom}
                          </div>
                          <div className="text-[11px] text-slate-400">{u.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.role === 'ROLE_SUPER_ADMIN'
                                ? 'bg-red-100 text-red-800'
                                : u.role === 'ROLE_RESPONSABLE'
                                ? 'bg-amber-100 text-amber-800'
                                : u.role === 'ROLE_SOUS_RESPONSABLE'
                                ? 'bg-indigo-100 text-indigo-800'
                                : u.role === 'ROLE_AGENT'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {getRoleBadgeLabel(u.role)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {u.serviceNom ? (
                            <div>
                              <div className="text-slate-800 font-semibold">{u.serviceNom}</div>
                              <div className="text-[10px] text-slate-400">{u.organisationNom}</div>
                            </div>
                          ) : u.organisationNom ? (
                            <div>
                              <div className="text-slate-800 font-semibold">{u.organisationNom}</div>
                              <div className="text-[10px] text-amber-700 font-semibold">
                                Organisation entière (tous services)
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-300 italic">Aucune affectation</span>
                          )}
                        </td>
                        <td className="py-3 px-4">{u.telephone || '—'}</td>
                        <td className="py-3 px-4">
                          {u.actif ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 text-[11px] font-semibold">
                              <CheckCircle size={12} /> Actif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-400 text-[11px] font-semibold">
                              <XCircle size={12} /> Désactivé
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                          <button
                            onClick={() => openEditUserModal(u)}
                            className="inline-flex items-center gap-1 text-[11px] text-indigo-700 hover:underline font-semibold"
                          >
                            <Edit3 size={12} /> Affecter
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(u.id)}
                            className="text-[11px] text-blue-900 hover:underline font-semibold"
                          >
                            {u.actif ? 'Désactiver' : 'Activer'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ORGANISATIONS & SERVICES */}
          {activeTab === 'ORGS' && (
            <div className="space-y-6">
              {/* Section Types d'organisations */}
              <section
                aria-labelledby={orgTypesSectionTitleId}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-900 shrink-0">
                      <Layers size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h2 id={orgTypesSectionTitleId} className="text-base font-bold text-slate-900">
                        Types d&apos;organisations
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Créez de nouvelles catégories institutionnelles pour les rendre immédiatement disponibles lors de la création d&apos;organisations.
                      </p>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                    {organisationTypes.filter((t) => t.actif).length} actif(s) / {organisationTypes.length} type(s)
                  </div>
                </div>

                <form
                  onSubmit={handleCreateOrgType}
                  aria-labelledby={orgTypesFormTitleId}
                  noValidate
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <h3 id={orgTypesFormTitleId} className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Ajouter un nouveau type d&apos;organisation
                  </h3>

                  {(orgTypeFormError || (orgTypeLibelleTouched && !newOrgType.libelle.trim())) && (
                    <div
                      id={orgTypeLibelleErrorId}
                      role="alert"
                      className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
                    >
                      {orgTypeFormError || "Le libellé du type d'organisation est obligatoire."}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                    <div className="md:col-span-4 space-y-1">
                      <label
                        htmlFor={orgTypeLibelleInputId}
                        className="text-[11px] font-semibold text-slate-700 block"
                      >
                        Libellé du type <span aria-hidden="true" className="text-rose-600">*</span>
                      </label>
                      <input
                        ref={orgTypeLibelleInputRef}
                        id={orgTypeLibelleInputId}
                        name="libelle"
                        type="text"
                        required
                        maxLength={150}
                        placeholder="ex: Agence Publique, Établissement Public"
                        value={newOrgType.libelle}
                        aria-invalid={
                          Boolean(orgTypeFormError || (orgTypeLibelleTouched && !newOrgType.libelle.trim()))
                            ? 'true'
                            : undefined
                        }
                        aria-describedby={
                          orgTypeFormError || (orgTypeLibelleTouched && !newOrgType.libelle.trim())
                            ? orgTypeLibelleErrorId
                            : undefined
                        }
                        onBlur={() => setOrgTypeLibelleTouched(true)}
                        onChange={(e) => {
                          const nextLibelle = e.target.value;
                          setOrgTypeFormError(null);
                          setNewOrgType((prev) => ({
                            ...prev,
                            libelle: nextLibelle,
                            code: orgTypeCodeTouched ? prev.code : buildOrgTypeSlug(nextLibelle),
                          }));
                        }}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1">
                      <label
                        htmlFor={orgTypeCodeInputId}
                        className="text-[11px] font-semibold text-slate-700 block"
                      >
                        Code technique
                      </label>
                      <input
                        id={orgTypeCodeInputId}
                        name="code"
                        type="text"
                        maxLength={50}
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="Auto-généré"
                        aria-describedby={orgTypeCodeHintId}
                        value={newOrgType.code}
                        onChange={(e) => {
                          const val = e.target.value;
                          setOrgTypeFormError(null);
                          if (!val.trim()) {
                            setOrgTypeCodeTouched(false);
                            setNewOrgType((prev) => ({
                              ...prev,
                              code: buildOrgTypeSlug(prev.libelle),
                            }));
                          } else {
                            setOrgTypeCodeTouched(true);
                            setNewOrgType((prev) => ({
                              ...prev,
                              code: val.toUpperCase().replace(/[^A-Z0-9_ -]+/g, ''),
                            }));
                          }
                        }}
                        className="w-full p-2 text-xs font-mono uppercase rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div className="md:col-span-5 space-y-1">
                      <label
                        htmlFor={orgTypeDescInputId}
                        className="text-[11px] font-semibold text-slate-700 block"
                      >
                        Description (optionnelle)
                      </label>
                      <input
                        id={orgTypeDescInputId}
                        name="description"
                        type="text"
                        maxLength={300}
                        placeholder="Rôle ou périmètre de cette catégorie d'institution..."
                        value={newOrgType.description}
                        onChange={(e) =>
                          setNewOrgType((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <p id={orgTypeCodeHintId} className="text-[11px] text-slate-500">
                      Le code est généré automatiquement depuis le libellé (modifiable avant validation).
                    </p>
                    <button
                      type="submit"
                      disabled={creatingOrgType}
                      className="px-4 py-2 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <PlusCircle size={14} aria-hidden="true" />
                      {creatingOrgType ? 'Ajout en cours...' : 'Ajouter ce type'}
                    </button>
                  </div>
                </form>

                {organisationTypes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Aucun type d&apos;organisation enregistré pour le moment.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {organisationTypes.map((orgType) => {
                      const usedCount = organisations.filter(
                        (o) => o.typeOrganisation?.toUpperCase() === orgType.code?.toUpperCase()
                      ).length;
                      return (
                        <div
                          key={orgType.id}
                          className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2.5 ${
                            orgType.actif
                              ? 'bg-slate-50/70 border-slate-200'
                              : 'bg-slate-100/80 border-slate-200 opacity-75'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 leading-snug">
                                {orgType.libelle}
                              </span>
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                                {orgType.code}
                              </span>
                            </div>
                            {orgType.description && (
                              <p className="text-[11px] text-slate-500 leading-relaxed">
                                {orgType.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                            <span className="text-[11px] font-medium text-slate-500">
                              {usedCount} organisation{usedCount > 1 ? 's' : ''}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleToggleOrgTypeStatus(orgType.id)}
                                className={`text-[10px] font-semibold px-2 py-1 rounded-lg border transition-colors ${
                                  orgType.actif
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                {orgType.actif ? 'Actif' : 'Inactif'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditOrgTypeModal(orgType)}
                                title={`Modifier ${orgType.libelle}`}
                                aria-label={`Modifier le type ${orgType.libelle}`}
                                className="p-1.5 rounded-lg border border-slate-200 bg-white text-indigo-700 hover:bg-indigo-50 transition-colors"
                              >
                                <Edit3 size={12} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={usedCount > 0}
                                onClick={() =>
                                  setDeletingTarget({
                                    kind: 'ORG_TYPE',
                                    id: orgType.id,
                                    label: orgType.libelle,
                                    detail: `Code ${orgType.code} — non utilisé par une organisation`,
                                  })
                                }
                                title={
                                  usedCount > 0
                                    ? `Suppression impossible : utilisé par ${usedCount} organisation(s)`
                                    : `Supprimer le type ${orgType.libelle}`
                                }
                                aria-label={`Supprimer le type ${orgType.libelle}`}
                                className="p-1.5 rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                              >
                                <Trash2 size={12} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-base font-bold text-slate-900">Structures Administratives Nationales</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setModalError(null);
                      setShowCreateServiceModal(true);
                    }}
                    className="px-3.5 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <PlusCircle size={14} /> Ajouter un Service
                  </button>
                  <button
                    type="button"
                    onClick={openCreateOrgModal}
                    className="px-3.5 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <PlusCircle size={14} /> Ajouter une Organisation
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {organisations.map((org) => {
                  const servicesOfOrg = allServices.filter((s) => s.organisationId === org.id);
                  const responsableOfOrg = users.find(
                    (u) => u.role === 'ROLE_RESPONSABLE' && u.organisationId === org.id
                  );
                  return (
                    <div
                      key={org.id}
                      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                            {org.code}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-1">{org.nom}</h3>
                          <span className="text-xs text-slate-400">
                            Type : {getOrgTypeLabel(org.typeOrganisation)}
                          </span>
                          <div className="mt-2 flex items-center gap-1.5 text-xs">
                            <UserCheck size={13} className={responsableOfOrg ? 'text-emerald-600' : 'text-slate-400'} />
                            {responsableOfOrg ? (
                              <span className="font-semibold text-emerald-800">
                                Responsable : {responsableOfOrg.prenom} {responsableOfOrg.nom} ({responsableOfOrg.email})
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">Aucun responsable désigné</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleToggleOrg(org.id)}
                            title={org.actif ? 'Désactiver' : 'Activer'}
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                              org.actif
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {org.actif ? 'Actif' : 'Désactivé'}
                          </button>
                          <button
                            onClick={() => openEditOrgModal(org)}
                            title="Modifier l'organisation"
                            aria-label={`Modifier ${org.nom}`}
                            className="p-1.5 rounded-lg border border-slate-200 text-indigo-700 hover:bg-indigo-50 transition-colors"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingTarget({
                                kind: 'ORG',
                                id: org.id,
                                label: org.nom,
                                detail: `Code ${org.code} (${servicesOfOrg.length} service(s) rattaché(s))`,
                              })
                            }
                            title="Supprimer l'organisation"
                            aria-label={`Supprimer ${org.nom}`}
                            className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <span className="text-[11px] font-bold text-slate-500 uppercase block">
                          Services Opérationnels ({servicesOfOrg.length})
                        </span>
                        {servicesOfOrg.length > 0 ? (
                          <div className="space-y-1.5">
                            {servicesOfOrg.map((s) => (
                              <div
                                key={s.id}
                                className="p-2.5 bg-slate-50 rounded-lg text-xs flex items-center justify-between gap-2 border border-slate-100"
                              >
                                <div className="min-w-0">
                                  <span className="font-semibold text-slate-700 block truncate">{s.nom}</span>
                                  <span className="font-mono text-[10px] text-slate-400">{s.code}</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    onClick={() => handleToggleService(s.id)}
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                      s.actif !== false
                                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                        : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                    }`}
                                  >
                                    {s.actif !== false ? 'Actif' : 'Inactif'}
                                  </button>
                                  <button
                                    onClick={() => openEditServiceModal(s)}
                                    title="Modifier le service"
                                    aria-label={`Modifier ${s.nom}`}
                                    className="p-1 rounded text-indigo-700 hover:bg-indigo-100/70 transition-colors"
                                  >
                                    <Edit3 size={13} />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setDeletingTarget({
                                        kind: 'SERVICE',
                                        id: s.id,
                                        label: s.nom,
                                        detail: `Code ${s.code} — ${org.nom}`,
                                      })
                                    }
                                    title="Supprimer le service"
                                    aria-label={`Supprimer ${s.nom}`}
                                    className="p-1 rounded text-rose-600 hover:bg-rose-100/70 transition-colors"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">Aucun service créé pour l'instant.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. CATALOGUE DÉMARCHES */}
          {activeTab === 'DEMARCHES' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-900">Catalogue des Procédures Numérisées</h2>
                <button
                  onClick={() => {
                    setModalError(null);
                    setShowCreateDemarcheModal(true);
                  }}
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
                >
                  <PlusCircle size={16} /> Créer une Démarche
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {demarches.map((d) => (
                  <div key={d.code} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded">
                        {d.code}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        Délai : {d.delaiIndicatifJours} jours
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{d.titre}</h3>
                    <p className="text-xs text-slate-500 line-clamp-3">{d.description || 'Pas de description.'}</p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] gap-2">
                      <span className={d.actif ? 'text-emerald-700 font-semibold' : 'text-slate-400 font-semibold'}>
                        {d.actif ? '● Active au catalogue' : '○ Désactivée'}
                      </span>
                      {d.id && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleDemarche(d.id)}
                            className="text-blue-900 hover:underline font-semibold"
                          >
                            {d.actif ? 'Désactiver' : 'Activer'}
                          </button>
                          <button
                            onClick={() => openEditDemarcheModal(d)}
                            title="Modifier la démarche"
                            aria-label={`Modifier ${d.titre}`}
                            className="p-1 rounded text-indigo-700 hover:bg-indigo-50 transition-colors"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingTarget({
                                kind: 'DEMARCHE',
                                id: d.id!,
                                label: d.titre,
                                detail: `Code ${d.code}`,
                              })
                            }
                            title="Supprimer la démarche"
                            aria-label={`Supprimer ${d.titre}`}
                            className="p-1 rounded text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'FINANCE' && <TreasuryFourEyesPanel />}
          {activeTab === 'IA' && <AiAuditHistoryPanel />}
        </>
      )}

      {/* Modal Créer Utilisateur */}
      {showCreateUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Créer un Compte Utilisateur</h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nom :</label>
                <input
                  type="text"
                  required
                  value={newUser.nom}
                  onChange={(e) => setNewUser({ ...newUser, nom: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Prénom :</label>
                <input
                  type="text"
                  required
                  value={newUser.prenom}
                  onChange={(e) => setNewUser({ ...newUser, prenom: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Email professionnel :</label>
              <input
                type="email"
                required
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Téléphone :</label>
                <input
                  type="text"
                  placeholder="+237 6..."
                  value={newUser.telephone}
                  onChange={(e) => setNewUser({ ...newUser, telephone: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Mot de passe provisoire :
                </label>
                <input
                  type="text"
                  placeholder="Civica@2026!"
                  value={newUser.motDePasse}
                  onChange={(e) => setNewUser({ ...newUser, motDePasse: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>

            {renderAffiliationSelectors({
              role: newUser.role,
              onRoleChange: (nextRole) =>
                setNewUser({
                  ...newUser,
                  role: nextRole,
                  serviceId:
                    nextRole === 'ROLE_AGENT' || nextRole === 'ROLE_SOUS_RESPONSABLE'
                      ? newUser.serviceId
                      : undefined,
                  organisationId:
                    nextRole === 'ROLE_RESPONSABLE' ? newUser.organisationId : undefined,
                }),
              serviceId: newUser.serviceId,
              onServiceChange: (nextServiceId) => setNewUser({ ...newUser, serviceId: nextServiceId }),
              organisationId: newUser.organisationId,
              onOrganisationChange: (nextOrgId) => setNewUser({ ...newUser, organisationId: nextOrgId }),
            })}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Créer l'utilisateur
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Modifier Rôle / Affectation Utilisateur */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateUser}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">
              Modifier l'affectation de {editingUser.prenom} {editingUser.nom}
            </h3>
            <p className="text-xs text-slate-500">{editingUser.email}</p>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            {renderAffiliationSelectors({
              role: editRole,
              onRoleChange: (nextRole) => setEditRole(nextRole),
              serviceId: editServiceId || undefined,
              onServiceChange: (nextServiceId) => setEditServiceId(nextServiceId || 0),
              organisationId: editOrgId || undefined,
              onOrganisationChange: (nextOrgId) => setEditOrgId(nextOrgId || 0),
              excludeUserId: editingUser.id,
            })}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Natif Créer Organisation */}
      <dialog
        ref={createOrgDialogRef}
        aria-labelledby={createOrgTitleId}
        onClose={closeCreateOrgModal}
        className="m-auto p-0 bg-transparent border-0 max-w-lg w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
      >
        <form
          onSubmit={handleCreateOrg}
          className="bg-white rounded-2xl w-full p-6 space-y-4 border border-slate-200"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h3 id={createOrgTitleId} className="text-base font-bold text-slate-900">
              Nouvelle Organisation Publique
            </h3>
            <button
              type="button"
              onClick={closeCreateOrgModal}
              aria-label="Fermer la fenêtre de création"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
          </div>

          {modalError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2"
            >
              <XCircle size={15} className="shrink-0 mt-0.5 text-rose-600" />
              <span>{modalError}</span>
            </div>
          )}

          <div>
            <label htmlFor={orgCodeInputId} className="text-[11px] font-semibold text-slate-700 block mb-1">
              Code unique <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id={orgCodeInputId}
              name="code"
              type="text"
              required
              autoFocus
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="ex: MINJUSTICE, DGSN, MAIRIE-DLA-1"
              value={newOrg.code}
              onChange={(e) => setNewOrg({ ...newOrg, code: e.target.value })}
              className="civica-field w-full p-2.5 text-xs rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label htmlFor={orgNomInputId} className="text-[11px] font-semibold text-slate-700 block mb-1">
              Nom officiel <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id={orgNomInputId}
              name="nom"
              type="text"
              required
              placeholder="ex: Ministère de la Justice"
              value={newOrg.nom}
              onChange={(e) => setNewOrg({ ...newOrg, nom: e.target.value })}
              className="civica-field w-full p-2.5 text-xs rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label htmlFor={orgTypeSelectId} className="text-[11px] font-semibold text-slate-700 block mb-1">
              Type d&apos;organisation <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <select
              id={orgTypeSelectId}
              name="typeOrganisation"
              value={newOrg.typeOrganisation}
              onChange={(e) => setNewOrg({ ...newOrg, typeOrganisation: e.target.value })}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-white"
            >
              {activeOrgTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <legend className="text-[11px] font-bold uppercase tracking-wider text-slate-700 px-1">
              Responsable de l&apos;organisation (optionnel)
            </legend>

            <div>
              <label htmlFor={orgRespEmailInputId} className="text-[11px] font-semibold text-slate-700 block">
                Adresse email du compte CIVICA
              </label>
              <p id={orgRespHintId} className="text-[11px] text-slate-500 mt-0.5 mb-1.5">
                La personne doit déjà disposer d&apos;un compte CIVICA. Elle recevra un email dès la création.
              </p>

              {(() => {
                const formatError =
                  respEmailBlurred &&
                  newOrg.responsableEmail.trim() &&
                  !isEmailFormatValid(newOrg.responsableEmail)
                    ? 'Format d’email invalide (ex: prenom.nom@domaine.cm).'
                    : null;
                const activeEmailError = formatError || respLookupError;

                return (
                  <>
                    <input
                      ref={respEmailInputRef}
                      id={orgRespEmailInputId}
                      name="responsableEmail"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="ex: futur.responsable@civica.cm"
                      value={newOrg.responsableEmail}
                      aria-invalid={activeEmailError ? 'true' : 'false'}
                      aria-describedby={
                        activeEmailError ? `${orgRespHintId} ${orgRespErrorId}` : orgRespHintId
                      }
                      onBlur={() => setRespEmailBlurred(true)}
                      onChange={(e) => {
                        setNewOrg({ ...newOrg, responsableEmail: e.target.value });
                        setRespLookupResult(null);
                        setRespLookupError(null);
                        setModalError(null);
                      }}
                      className={`civica-field w-full p-2.5 text-xs rounded-xl border bg-white ${
                        activeEmailError ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                      }`}
                    />

                    {/* Bouton Rechercher placé juste en dessous du champ */}
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={handleLookupResponsable}
                        disabled={respLookupLoading}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-900/30 text-blue-900 text-xs font-bold shadow-xs transition-colors disabled:opacity-60"
                      >
                        <Search size={13} />
                        <span>{respLookupLoading ? 'Recherche en cours...' : 'Rechercher'}</span>
                      </button>
                      {(newOrg.responsableEmail || respLookupResult || respLookupError) && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewOrg({ ...newOrg, responsableEmail: '' });
                            setRespLookupResult(null);
                            setRespLookupError(null);
                            setRespEmailBlurred(false);
                          }}
                          className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 px-2 py-1"
                        >
                          Effacer
                        </button>
                      )}
                    </div>

                    <div aria-live="polite" className="mt-2">
                      {activeEmailError && (
                        <div
                          id={orgRespErrorId}
                          className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
                        >
                          <XCircle size={15} className="shrink-0 mt-0.5 text-rose-600" />
                          <span>
                            <strong>Erreur :</strong> {activeEmailError}
                          </span>
                        </div>
                      )}

                      {respLookupResult && (() => {
                        const ineligibilityReason = getResponsableIneligibilityReason(respLookupResult);
                        const isEligible = !ineligibilityReason;
                        return (
                          <div
                            className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                              isEligible
                                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                                : 'bg-amber-50 border-amber-300 text-amber-950'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="font-bold flex items-center gap-1.5">
                                {isEligible ? (
                                  <CheckCircle size={15} className="text-emerald-600 shrink-0" />
                                ) : (
                                  <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                                )}
                                <span>
                                  {respLookupResult.prenom} {respLookupResult.nom}
                                </span>
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-slate-200 text-slate-700">
                                {getRoleBadgeLabel(respLookupResult.role)}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-700">
                              <div className="flex items-center gap-1.5 truncate">
                                <Mail size={12} className="text-slate-400 shrink-0" />
                                <span className="truncate">{respLookupResult.email}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Phone size={12} className="text-slate-400 shrink-0" />
                                <span>{respLookupResult.telephone || 'Numéro non renseigné'}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
                              <span
                                className={`px-2 py-0.5 rounded bg-white border ${
                                  respLookupResult.emailVerifie
                                    ? 'border-emerald-200 text-emerald-700'
                                    : 'border-amber-200 text-amber-700'
                                }`}
                              >
                                {respLookupResult.emailVerifie ? 'Email vérifié' : 'Email non vérifié'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded bg-white border ${
                                  respLookupResult.actif
                                    ? 'border-emerald-200 text-emerald-700'
                                    : 'border-rose-200 text-rose-700'
                                }`}
                              >
                                {respLookupResult.actif ? 'Compte actif' : 'Compte désactivé'}
                              </span>
                              {respLookupResult.createdAt && (
                                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                                  Inscrit le {new Date(respLookupResult.createdAt).toLocaleDateString('fr-FR')}
                                </span>
                              )}
                            </div>

                            {(respLookupResult.organisationNom || respLookupResult.serviceNom) && (
                              <p className="text-[11px] text-slate-600">
                                Rattachement actuel :{' '}
                                <strong>
                                  {respLookupResult.organisationNom || ''}
                                  {respLookupResult.serviceNom ? ` — ${respLookupResult.serviceNom}` : ''}
                                </strong>
                              </p>
                            )}

                            {ineligibilityReason ? (
                              <p className="text-[11px] font-semibold text-amber-900">
                                {ineligibilityReason}
                              </p>
                            ) : (
                              <p className="text-[11px] text-emerald-800">
                                Compte éligible : cet utilisateur sera nommé Responsable d&apos;Organisation et notifié par email à la création.
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </>
                );
              })()}
            </div>
          </fieldset>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={closeCreateOrgModal}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={creatingOrg}
              className="px-4 py-2 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold shadow"
            >
              {creatingOrg ? 'Création en cours...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </dialog>

      {/* Modal Modifier Organisation */}
      {editingOrg && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateOrg}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Modifier l'Organisation Publique</h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Code unique :</label>
              <input
                type="text"
                required
                value={editOrgForm.code}
                onChange={(e) => setEditOrgForm({ ...editOrgForm, code: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nom officiel :</label>
              <input
                type="text"
                required
                value={editOrgForm.nom}
                onChange={(e) => setEditOrgForm({ ...editOrgForm, nom: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Type d'organisation :</label>
              <select
                value={editOrgForm.typeOrganisation}
                onChange={(e) => setEditOrgForm({ ...editOrgForm, typeOrganisation: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
              >
                {(() => {
                  const hasCurrent = activeOrgTypeOptions.some(
                    (opt) => opt.value.toUpperCase() === editOrgForm.typeOrganisation.toUpperCase()
                  );
                  const options = hasCurrent
                    ? activeOrgTypeOptions
                    : [
                        ...activeOrgTypeOptions,
                        {
                          value: editOrgForm.typeOrganisation,
                          label: `${getOrgTypeLabel(editOrgForm.typeOrganisation)} (actuel)`,
                        },
                      ];
                  return options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ));
                })()}
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editOrgForm.actif}
                onChange={(e) => setEditOrgForm({ ...editOrgForm, actif: e.target.checked })}
                className="rounded border-slate-300 text-blue-900"
              />
              Organisation active sur la plateforme
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingOrg(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Créer Service */}
      {showCreateServiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateService}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Nouveau Service Administratif</h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Organisation de rattachement :
              </label>
              <select
                value={newService.organisationId}
                onChange={(e) => setNewService({ ...newService, organisationId: Number(e.target.value) })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                required
              >
                <option value={0}>-- Choisir une organisation --</option>
                {organisations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nom} ({o.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Code service :</label>
              <input
                type="text"
                required
                placeholder="ex: SR-PASSEPORT, ETAT-CIVIL-CENTRE"
                value={newService.code}
                onChange={(e) => setNewService({ ...newService, code: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nom du service :</label>
              <input
                type="text"
                required
                placeholder="ex: Bureau des Étrangers et Visas"
                value={newService.nom}
                onChange={(e) => setNewService({ ...newService, nom: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateServiceModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Créer le service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Modifier Service */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateService}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Modifier le Service Administratif</h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Organisation de rattachement :
              </label>
              <select
                value={editServiceForm.organisationId}
                onChange={(e) =>
                  setEditServiceForm({ ...editServiceForm, organisationId: Number(e.target.value) })
                }
                className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                required
              >
                {organisations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nom} ({o.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Code service :</label>
              <input
                type="text"
                required
                value={editServiceForm.code}
                onChange={(e) => setEditServiceForm({ ...editServiceForm, code: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nom du service :</label>
              <input
                type="text"
                required
                value={editServiceForm.nom}
                onChange={(e) => setEditServiceForm({ ...editServiceForm, nom: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editServiceForm.actif}
                onChange={(e) => setEditServiceForm({ ...editServiceForm, actif: e.target.checked })}
                className="rounded border-slate-300 text-blue-900"
              />
              Service actif
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Créer Démarche */}
      {showCreateDemarcheModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateDemarche}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Ajouter une Démarche Administrative</h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Code démarche :</label>
              <input
                type="text"
                required
                placeholder="ex: DEM-PASSEPORT"
                value={newDemarche.code}
                onChange={(e) => setNewDemarche({ ...newDemarche, code: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Intitulé de la démarche :
              </label>
              <input
                type="text"
                required
                placeholder="ex: Délivrance du Passeport Ordinaire Biométrique"
                value={newDemarche.titre}
                onChange={(e) => setNewDemarche({ ...newDemarche, titre: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Description / Modalités :
              </label>
              <textarea
                rows={3}
                placeholder="Conditions générales, pièces à fournir et contexte légal..."
                value={newDemarche.description}
                onChange={(e) => setNewDemarche({ ...newDemarche, description: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Délai indicatif (jours) :
              </label>
              <input
                type="number"
                min={1}
                required
                value={newDemarche.delaiIndicatifJours}
                onChange={(e) => setNewDemarche({ ...newDemarche, delaiIndicatifJours: Number(e.target.value) })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateDemarcheModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer la démarche
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Modifier Démarche */}
      {editingDemarche && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateDemarche}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Modifier la Démarche Administrative</h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {modalError}
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Code démarche :</label>
              <input
                type="text"
                required
                value={editDemarcheForm.code}
                onChange={(e) => setEditDemarcheForm({ ...editDemarcheForm, code: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Intitulé de la démarche :
              </label>
              <input
                type="text"
                required
                value={editDemarcheForm.titre}
                onChange={(e) => setEditDemarcheForm({ ...editDemarcheForm, titre: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Description / Modalités :
              </label>
              <textarea
                rows={3}
                value={editDemarcheForm.description}
                onChange={(e) => setEditDemarcheForm({ ...editDemarcheForm, description: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Délai indicatif (jours) :
              </label>
              <input
                type="number"
                min={1}
                required
                value={editDemarcheForm.delaiIndicatifJours}
                onChange={(e) =>
                  setEditDemarcheForm({ ...editDemarcheForm, delaiIndicatifJours: Number(e.target.value) })
                }
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editDemarcheForm.actif}
                onChange={(e) => setEditDemarcheForm({ ...editDemarcheForm, actif: e.target.checked })}
                className="rounded border-slate-300 text-blue-900"
              />
              Démarche active au catalogue
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDemarche(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Modifier Type d'Organisation (native dialog) */}
      <dialog
        ref={editOrgTypeDialogRef}
        aria-labelledby={editOrgTypeTitleId}
        onCancel={(e) => {
          e.preventDefault();
          closeEditOrgTypeModal();
        }}
        onClose={() => {
          if (editOrgTypeDialogRef.current) {
            editOrgTypeDialogRef.current.returnValue = '';
          }
          if (editingOrgType) {
            setEditingOrgType(null);
            setModalError(null);
          }
        }}
        className="civica-modal m-auto bg-white rounded-2xl max-w-md w-[calc(100%-2rem)] p-6 shadow-2xl border border-slate-200 backdrop:bg-slate-900/50 backdrop:backdrop-blur-xs"
      >
        {editingOrgType && (
          <form onSubmit={handleUpdateOrgType} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id={editOrgTypeTitleId} className="text-base font-bold text-slate-900">
                  Modifier le type d&apos;organisation
                </h3>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                  Code : {editingOrgType.code}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditOrgTypeModal}
                aria-label="Fermer la fenêtre"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {modalError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
              >
                {modalError}
              </div>
            )}

            <div>
              <label
                htmlFor={editOrgTypeLibelleInputId}
                className="text-[11px] font-semibold text-slate-700 block mb-1"
              >
                Libellé officiel <span aria-hidden="true" className="text-rose-600">*</span>
              </label>
              <input
                id={editOrgTypeLibelleInputId}
                name="libelle"
                type="text"
                required
                autoFocus
                maxLength={150}
                value={editOrgTypeForm.libelle}
                onChange={(e) =>
                  setEditOrgTypeForm((prev) => ({ ...prev, libelle: e.target.value }))
                }
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label
                htmlFor={editOrgTypeDescInputId}
                className="text-[11px] font-semibold text-slate-700 block mb-1"
              >
                Description
              </label>
              <textarea
                id={editOrgTypeDescInputId}
                name="description"
                rows={3}
                maxLength={300}
                value={editOrgTypeForm.description}
                onChange={(e) =>
                  setEditOrgTypeForm((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id={editOrgTypeActifInputId}
                name="actif"
                type="checkbox"
                checked={editOrgTypeForm.actif}
                onChange={(e) =>
                  setEditOrgTypeForm((prev) => ({ ...prev, actif: e.target.checked }))
                }
                className="rounded border-slate-300 text-blue-900"
              />
              <label
                htmlFor={editOrgTypeActifInputId}
                className="text-xs font-medium text-slate-700 cursor-pointer"
              >
                Type actif et sélectionnable lors de la création d&apos;organisations
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeEditOrgTypeModal}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingOrgType}
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold shadow"
              >
                {savingOrgType ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* Modal Confirmation Suppression */}
      {deletingTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Confirmer la suppression
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Voulez-vous vraiment supprimer{' '}
                  {deletingTarget.kind === 'ORG'
                    ? "l'organisation"
                    : deletingTarget.kind === 'ORG_TYPE'
                    ? "le type d'organisation"
                    : deletingTarget.kind === 'SERVICE'
                    ? 'le service'
                    : 'la démarche'}{' '}
                  <span className="font-bold text-slate-900">« {deletingTarget.label} »</span> ?
                </p>
                <p className="text-[11px] font-mono text-slate-400">{deletingTarget.detail}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
