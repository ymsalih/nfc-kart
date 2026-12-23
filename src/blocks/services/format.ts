export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} sa`, rest && `${rest} dk`].filter(Boolean).join(" ");
};
