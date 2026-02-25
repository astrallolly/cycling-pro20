/** @type {const} */
const themeColors = {
  primary:    { light: '#1A73E8', dark: '#4DA6FF' },

  // Fond général de l’app
  background: { light: '#FFFFFF', dark: '#020617' }, // gris très foncé / bleu nuit

  // Fond des cartes (Paramètres, sections, cartes de l’app)
  surface:    { light: '#F8F9FA', dark: '#0B1220' },

  // Couleur principale du texte
  foreground: { light: '#1A1A2E', dark: '#E5E7EB' },

  // Texte secondaire
  muted:      { light: '#6B7280', dark: '#9CA3AF' },

  // Bordures
  border:     { light: '#E5E7EB', dark: '#1F2933' },

  success:    { light: '#10B981', dark: '#34D399' },
  warning:    { light: '#F59E0B', dark: '#FBBF24' },
  error:      { light: '#EF4444', dark: '#F87171' },
  accent:     { light: '#FF6B35', dark: '#FF8C5A' },
};

module.exports = { themeColors };