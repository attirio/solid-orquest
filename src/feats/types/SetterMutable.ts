export type SetterMutable< MUTABLE > =
  ( fun:( ( value:MUTABLE ) => MUTABLE ) | MUTABLE ) => MUTABLE

