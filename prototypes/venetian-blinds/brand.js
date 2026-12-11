// Name and headline options for the made-up blinds maker, to choose between in the dev panel.

export const BRANDS = [
  { key: 'lamel', name: 'Lamel', headline: 'Light, on your terms.' },
  { key: 'halflight', name: 'Halflight', headline: 'Made for the light you actually get.' },
  { key: 'slatsill', name: 'Slat & Sill', headline: 'Every room has its own weather.' },
];

export function applyBrand(key) {
  const brand = BRANDS.find((b) => b.key === key) || BRANDS[0];
  document.querySelector('.wordmark').textContent = brand.name;
  document.querySelector('.headline').textContent = brand.headline;
  document.title = brand.name;
  return brand;
}
