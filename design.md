# CyclePro - Design Mobile Interface

## Orientation & Usage
- **Portrait uniquement (9:16)**
- **Usage à une main** optimisé
- Conforme aux Apple Human Interface Guidelines (HIG)

---

## Color Palette

### Mode Clair
- **Background**: `#FFFFFF` (blanc pur)
- **Surface/Cards**: `#F8F9FA` (gris très clair)
- **Primary**: `#1A73E8` (bleu moderne Google-like)
- **Primary Dark**: `#1557B0`
- **Foreground**: `#1A1A2E` (noir profond)
- **Muted**: `#6B7280` (gris moyen)
- **Border**: `#E5E7EB` (gris clair)
- **Accent**: `#FF6B35` (orange vif pour les badges/countdown)
- **Success**: `#10B981` (vert émeraude)
- **Warning**: `#F59E0B` (ambre)
- **Error**: `#EF4444` (rouge)

### Mode Sombre
- **Background**: `#0A0A0A` (noir profond)
- **Surface/Cards**: `#1A1A2E` (bleu-noir)
- **Primary**: `#4DA6FF` (bleu clair)
- **Foreground**: `#F1F5F9` (blanc cassé)
- **Muted**: `#94A3B8` (gris clair)
- **Border**: `#1E293B` (gris sombre)
- **Accent**: `#FF8C5A` (orange clair)

---

## Screen List

### 1. Écran "Courses à venir" (Tab principal - Accueil)
- **Contenu**: Liste scrollable de cartes de courses UCI WorldTour
- **Chaque carte affiche**:
  - Nom de la course
  - Date (format français)
  - Compte à rebours automatique (J-X)
  - Drapeau du pays
  - Badge de diffusion TV française (chaîne)
  - Classe UCI (WorldTour)
- **Layout**: Cartes arrondies (border-radius 16px), ombre légère, espacement 12px
- **Header**: Titre "Courses à venir" avec icône vélo

### 2. Écran "Détail Course" (navigation push)
- **Contenu**:
  - En-tête avec nom complet et drapeau
  - Section info: date, lieu, type, distance, classe
  - Section "Diffusion TV" avec chaîne(s) française(s)
  - Section "Liste de départ" avec statut officiel
  - Section "Principaux coureurs / Favoris" (si liste confirmée)
- **Layout**: ScrollView avec sections en cartes arrondies

### 3. Écran "Paramètres" (Tab)
- **Contenu**:
  - Sélecteur Mode Clair / Mode Sombre (switch toggle)
  - Version de l'application (1.0.0)
  - Date de dernière mise à jour
  - Section "À propos" avec description et sources

---

## Tab Bar (Bottom Navigation)

| Tab | Icône | Label |
|-----|-------|-------|
| Courses | calendar | Courses |
| Paramètres | settings | Paramètres |

- 2 onglets seulement (préparé pour un futur onglet "Résultats")
- Style iOS natif, fond adaptatif au thème

---

## Key User Flows

### Flow 1: Consulter les courses à venir
1. L'utilisateur ouvre l'app → Onglet "Courses" affiché
2. Liste scrollable des courses triées par date
3. Chaque carte montre le compte à rebours en temps réel
4. Badge TV visible directement sur la carte

### Flow 2: Voir le détail d'une course
1. L'utilisateur tape sur une carte de course
2. Navigation vers l'écran de détail
3. Informations complètes affichées
4. Section "Liste de départ" avec statut
5. Si confirmée: liste des principaux coureurs avec nom, équipe, nationalité
6. Si non confirmée: message clair "Liste de départ non encore officiellement publiée"

### Flow 3: Changer le thème
1. L'utilisateur va dans l'onglet "Paramètres"
2. Toggle le switch Mode Clair / Mode Sombre
3. Changement instantané de tout l'UI
4. Préférence mémorisée via AsyncStorage

---

## UI Components

### Carte de Course
- Border-radius: 16px
- Ombre: `0 2px 8px rgba(0,0,0,0.08)` (clair) / `0 2px 8px rgba(0,0,0,0.3)` (sombre)
- Padding: 16px
- Background: surface color
- Border: 1px border color

### Badge TV
- Pill shape (border-radius full)
- Background: primary color avec opacité 15%
- Texte: primary color
- Icône TV à gauche

### Badge Countdown
- Pill shape
- Background: accent color
- Texte: blanc
- Format: "J-14" ou "En cours"

### Section Header
- Texte bold 18px
- Icône à gauche
- Ligne de séparation en dessous

---

## Typography
- **Titres**: System font bold, 24-28px
- **Sous-titres**: System font semibold, 18-20px
- **Corps**: System font regular, 15-16px
- **Captions**: System font regular, 13px
- **Badges**: System font medium, 12-13px
