# 🌐 CIVICA — Portail Web (Frontend)

> **Application Web pour usagers citoyens et postes de travail administratifs**  
> *Composant de la plateforme CIVICA (INF4027 — Master 1 Informatique · Université de Yaoundé I)*

---

## 🛠️ Stack Technologique

* **Framework :** React 18+
* **Outillage de build :** Vite 5
* **Langage :** TypeScript (mode strict)
* **Styling :** Tailwind CSS
* **Routage :** React Router DOM v6
* **Client HTTP :** Axios (avec intercepteur de jeton JWT)
* **Icônes :** Lucide React

---

## 📁 Structure du Projet

```text
src/
├── api/            # Configuration Axios, intercepteurs JWT & endpoints
├── components/     # Composants UI partagés (Header, Timeline, Badges)
├── pages/
│   ├── citizen/    # Espace Citoyen (Dépôt de dossier, Suivi en temps réel)
│   ├── agent/      # Espace Agent (Files d'attente, Instruction, Contrôle IA)
│   ├── manager/    # Espace Responsable (Validation finale, Statistiques)
│   └── admin/      # Espace Super-Admin (Paramétrage des organisations)
├── App.tsx         # Composant racine
├── main.tsx        # Point d'entrée de l'application
└── index.css       # Directives Tailwind CSS
```

---

## 🚀 Lancement & Développement Local

### 1. Prérequis
* Node.js v18+ ou v20+ (`node -v`)
* npm (`npm -v`)
* Backend Spring Boot actif sur `http://localhost:8080`

### 2. Installation des dépendances
```bash
npm install
```

### 3. Démarrer le serveur de développement
```bash
npm run dev
```

L'application est disponible sur : **[http://localhost:5173](http://localhost:5173)**

*(Le proxy Vite redirige automatiquement les appels `/api` vers `http://localhost:8080`).*

---

## 📦 Build pour la Production

```bash
npm run build
```
Les fichiers compilés et optimisés sont générés dans le dossier `dist/`.

