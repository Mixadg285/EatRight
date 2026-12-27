/** "lightly_active" -> "Lightly Active" */
export const formatLabel = (text: string): string =>
  text
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** "lightly_active" -> "Lightly active" */
export const formatSentence = (text?: string): string => {
  if (!text) return 'N/A';
  const words = text.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};
