export const PRIMITIVES = ['int', 'double', 'boolean', 'String'] as const;

export function isPrimitive(name: string): boolean {
  return (PRIMITIVES as readonly string[]).includes(name);
}

/** Typ einer Variable, eines Parameters oder Rückgabewerts. base ist ein Primitivtyp oder ein Klassenname. */
export interface TypeRef {
  base: string;
  isArray: boolean;
  /** Typargument einer Liste, z. B. String in ArrayList<String>. */
  arg?: string;
}

export type Value =
  | { t: 'int'; v: number }
  | { t: 'double'; v: number }
  | { t: 'boolean'; v: boolean }
  | { t: 'String'; v: string }
  | { t: 'null' }
  | { t: 'array'; elem: string; items: Value[] }
  | { t: 'obj'; cls: string; fields: Map<string, Field> }
  | { t: 'list'; elem?: string; items: Value[] };

/** Eine Variable oder Eigenschaft. value ist undefined, solange noch nichts zugewiesen wurde. */
export interface Field {
  type: TypeRef;
  value?: Value;
}

export interface Param {
  type: TypeRef;
  name: string;
}

/** Methode oder Konstruktor. ret null bedeutet void. */
export interface MethodDecl {
  name: string;
  params: Param[];
  ret: TypeRef | null;
  body: Stmt[];
  line: number;
}

export interface FieldDecl {
  type: TypeRef;
  name: string;
  init?: Expr;
  line: number;
}

export interface ClassDecl {
  name: string;
  fields: FieldDecl[];
  ctors: MethodDecl[];
  methods: MethodDecl[];
  line: number;
}

export interface Program {
  classes: ClassDecl[];
  methods: MethodDecl[];
  body: Stmt[];
}

export type Expr =
  | { k: 'lit'; value: Value; line: number }
  | { k: 'var'; name: string; line: number }
  | { k: 'this'; line: number }
  | { k: 'un'; op: '-' | '!'; e: Expr; line: number }
  | { k: 'bin'; op: string; l: Expr; r: Expr; line: number }
  | { k: 'index'; arr: Expr; idx: Expr; line: number }
  | { k: 'field'; obj: Expr; name: string; line: number }
  | { k: 'call'; name: string; args: Expr[]; line: number }
  | { k: 'mcall'; obj: Expr; name: string; args: Expr[]; line: number }
  | { k: 'new'; cls: string; elem?: string; args: Expr[]; line: number }
  | { k: 'newArr'; elem: string; size: Expr; line: number }
  | { k: 'arrLit'; elem?: string; items: Expr[]; line: number };

export type Stmt =
  | { k: 'decl'; type: TypeRef; name: string; init?: Expr; line: number }
  | { k: 'assign'; target: Expr; op: string; e: Expr; line: number }
  | { k: 'incdec'; target: Expr; op: '++' | '--'; line: number }
  | { k: 'expr'; e: Expr; line: number }
  | { k: 'return'; e?: Expr; line: number }
  | { k: 'if'; cond: Expr; then: Stmt[]; else?: Stmt[]; line: number }
  | { k: 'while'; cond: Expr; body: Stmt[]; line: number }
  | { k: 'for'; init?: Stmt; cond?: Expr; update?: Stmt; body: Stmt[]; line: number }
  | { k: 'foreach'; type: TypeRef; name: string; iter: Expr; body: Stmt[]; line: number }
  | { k: 'block'; body: Stmt[]; line: number }
  | { k: 'print'; e?: Expr; newline: boolean; line: number }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number };
