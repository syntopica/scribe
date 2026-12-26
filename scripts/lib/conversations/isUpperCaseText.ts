/** Whether `text` has a cased letter and none in lower case. */
export const isUpperCaseText = (text: string) =>
  text === text.toUpperCase() && text !== text.toLowerCase()
