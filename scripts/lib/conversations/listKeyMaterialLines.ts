import { KEY_MATERIAL_RUN_MIN_LENGTH } from './constants/KEY_MATERIAL_RUN_MIN_LENGTH'

/** The base64 lines of a removed private key, whose line breaks may be real or escaped. */
export const listKeyMaterialLines = (key: string) =>
  key
    .replaceAll(/\\[nrt]/gu, ' ')
    .split(/[^A-Za-z0-9+/=]/u)
    .filter((line) => line.length >= KEY_MATERIAL_RUN_MIN_LENGTH)
