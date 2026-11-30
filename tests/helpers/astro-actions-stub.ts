export class ActionError extends Error {
  code: string;
  constructor({ code }: { code: string }) {
    super(code);
    this.code = code;
  }
}
