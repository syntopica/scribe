import { promises as fs } from 'node:fs'
import { isChosenSecretPassage } from './isChosenSecretPassage'

/** The chosen secrets' places listed in a JSON file. */
export const readChosenSecretPassagesFile = async (path: string) => {
  const passages = JSON.parse(await fs.readFile(path, 'utf8')) as unknown
  if (!Array.isArray(passages) || !passages.every(isChosenSecretPassage))
    throw new Error(`${path}: not a list of chosen secret passages`)
  return passages
}
