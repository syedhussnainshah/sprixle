/**
 * Calculates the age in years based on the provided birthdate string.
 *
 * @param birthdate - The birthdate as a string in a format recognized by the JavaScript `Date` constructor (e.g., 'YYYY-MM-DD').
 * @returns The calculated age in years as a number.
 */
export function getAge(birthdate: string) {
  const today = new Date();
  const birth = new Date(birthdate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}
