/** What may stand between a credential's label and its value: `"password": "`, `Clave **`, `password is `. */
export const LABEL_TO_VALUE_SOURCE = String.raw`["'\x60*\\\]]*\s*(?:is|es)?[\s:=|(>]*["'\x60*\\]*$`
