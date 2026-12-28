import { readFileSync } from 'node:fs'
import type { PackageManifest } from './types/PackageManifest'

/** The version `scribe --version` prints, as `package.json` declares it. */
export const scribeVersion = (): string =>
  (
    JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as PackageManifest
  ).version
