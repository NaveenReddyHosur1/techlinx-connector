import { slugAtsCode } from './atsCode'
import { connectorBuilderApi } from './api'

/** Pick a unique ATS code for `name` (e.g. WORKDAY, WORKDAY_2). */
export async function resolveUniqueAtsCode(name: string): Promise<string> {
  const base = slugAtsCode(name)
  let code = base
  for (let n = 1; n <= 99; n++) {
    if (n > 1) code = `${base}_${n}`.slice(0, 80)
    const res = await connectorBuilderApi.checkCode(code)
    if (res.available) return code
  }
  throw new Error('Could not generate a unique ATS code. Try a different name.')
}