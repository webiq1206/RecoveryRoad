/** The first module is free. All other valid module indexes require Premium. */
export function canOpenWorkbookExercise(index: number, premium: boolean): boolean {
  return Number.isInteger(index) && index >= 0 && (index === 0 || premium);
}
