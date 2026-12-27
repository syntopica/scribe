/** Whether a value is, or holds, a UUID. */
export const isUuidValue = (value: string) =>
  /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/iu.test(value)
