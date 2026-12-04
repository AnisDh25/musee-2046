// Avatars proposés sur le profil : badges du musée (aucun envoi de photo).
export const AVATARS = ["explorateur", "climat", "etoiles", "porte", "savoir", "energie"] as const;
export type Avatar = (typeof AVATARS)[number];
