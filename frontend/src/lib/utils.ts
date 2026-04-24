export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export const amenityLabels: Record<string, string> = {
  wifi: 'WiFi',
  water: 'Water',
  electricity: 'Electricity',
  security: 'Security',
  parking: 'Parking',
  laundry: 'Laundry',
  furnished: 'Furnished',
  kitchen: 'Kitchen',
  bathroom: 'Bathroom',
  study_room: 'Study Room',
  gym: 'Gym',
  pool: 'Pool',
  garden: 'Garden',
  cctv: 'CCTV',
  backup_power: 'Backup Power',
  cleaning: 'Cleaning',
};

export const propertyTypeLabels: Record<string, string> = {
  single_room: 'Single Room',
  shared_room: 'Shared Room',
  apartment: 'Apartment',
  house: 'House',
  commune: 'Commune',
};
