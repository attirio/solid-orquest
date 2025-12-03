type IsExactFunction<T, U> = 
  T extends (...args: infer A1) => infer R1
    ? U extends (...args: infer A2) => infer R2
      ? [A1] extends [A2] // Comparación exacta de parámetros
        ? [A2] extends [A1] // Asegura bidireccionalidad en parámetros
          ? ReturnType<T> extends ReturnType<U> // Comparación exacta de retornos
            ? ReturnType<U> extends ReturnType<T> // Asegura bidireccionalidad en retornos
              ? true
              : 'not R2 = R1'
            : 'not R1 = R2'
          : 'not a2 = a1'
        : 'not a1 = a2'
      : 'not f2'
    : 'not f1';

type IsFunction< T > = T extends Function ? true : false

export type GET<V> = ( () => V )

export type SET<V> = ( ( ...args:any[] ) => Promise< V > )

export type Accessor<T> = () => T;

export type Setter<in out T> = {
  <U extends T>(
    ...args: undefined extends T ? [] : [value: Exclude<U, Function> | ((prev: T) => U)]
  ): undefined extends T ? undefined : Promise< U >;
  <U extends T>(value: (prev: T) => U): Promise< U >;
  <U extends T>(value: Exclude<U, Function>): Promise< U >;
  <U extends T>(value: Exclude<U, Function> | ((prev: T) => U)): Promise< U >;
};

export type EventFunction<
    Keys extends string[],
    Args extends any[],
    Acc extends Record<string, any> = {},
    LastType = null,
    LastArg = null,
  > =
    Keys extends []
      ? Acc
      : Keys extends [ infer First extends string, ...infer Rest extends string[] ]
        ? Args extends [ infer FirstArg, ... infer RestArgs ]
          ? EventFunction<
              Rest extends string[] ? Rest : [],
              IsExactFunction<LastType, Accessor< LastArg > > extends true ? Args : RestArgs,
              Acc & { [K in First]: IsExactFunction<LastType, Accessor< LastArg > > extends true
                ? Setter< LastArg >
                : IsFunction<FirstArg> extends true
                  ? FirstArg 
                  : Accessor< FirstArg > },
              IsExactFunction<LastType, Accessor< LastArg > > extends true
                ? Setter< FirstArg >
                : IsFunction<FirstArg> extends true
                  ? ( ...args:Parameters< FirstArg & ( ( args:any[] ) => any ) > ) => Promise<ReturnType< FirstArg & ( ( args:any[] ) => any ) > >
                  : Accessor< FirstArg >,
              FirstArg
            >
          : EventFunction<
              Rest extends string[] ? Rest : never,
              [],
              Acc & { [K in First]: IsExactFunction<LastType, Accessor< LastArg > > extends true
                ? Setter< LastArg >
                : never }
            >
        : Acc

export type TransformToEventFunction<
  Args extends [ ...any ],
  Keys extends string[] = ExtractOfType< Args, string >,
  Values extends any[]  = ExtractConstArrays< Args > ,
  > = 
  EventFunction< Keys, Values >

export type ExtractOfType<
    T extends any[],
    Type
   > = 
  T extends [ infer First, ...infer Rest ]
    ? First extends Type
      ? [ First, ... ExtractOfType< Rest, Type > ] // Si es Type, lo incluimos
      : ExtractOfType<Rest, Type > // Si no es Type, lo ignoramos
    : [];

export type ExtractConstArrays<
    T extends any[]
   > = CreateMutable<
  T extends [ infer First, ...infer Rest ]
    ? First extends readonly [ infer A ]
      ? [ UncoverType<[A]>, ... ExtractConstArrays< Rest > ] // Si es Type, lo incluimos
      : ExtractConstArrays<Rest>
    : []  // Caso base: no hay más elementos
>

type GetPrimitive< P > = P extends boolean|number|string
  ? P extends string ? string
    : P extends number ? number
    : P extends boolean ? boolean
    : P
  : P

type UncoverType<U> = U extends readonly [ infer A ]
  ? IsUnion< A > extends true
    ? A
    :GetPrimitive< A >
  : never

type IsUnion<T> = [T] extends [UnionToIntersection<T>] ? false : true

type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends ((k: infer I) => void) ? I : never

type CreateMutable<Type> = {
  -readonly [Property in keyof Type]: Type[Property];
};

export type Registry< Value extends any> =
  Value extends Function
    ? string
    : [ string, string ]

