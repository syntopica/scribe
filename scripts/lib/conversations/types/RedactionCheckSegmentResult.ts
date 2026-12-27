/** Old and replacement hashes, and replacements the redactor would change again. */
export interface RedactionCheckSegmentResult {
  replaced: [string, string][]
  stillRedactable: string[]
}
