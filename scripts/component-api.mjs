// Build lab documentation from the public entry point. TypeScript stays on the
// dev/build side, never in the browser or the published component package.
import ts from "typescript";

function componentApi() {
  const program = ts.createProgram(["packages/index.tsx"], {
    moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, strict: true, skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const entry = program.getSourceFile("packages/index.tsx");
  const result = {};
  for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(entry))) {
    const name = symbol.name;
    if (!/^[A-Z]/.test(name)) continue;
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const fn = target.declarations?.find(node => ts.isFunctionDeclaration(node) && node.body);
    if (!fn || !ts.isFunctionDeclaration(fn)) continue;
    const defaults = new Map();
    function collect(node) {
      if (ts.isBindingElement(node) && node.initializer) {
        defaults.set((node.propertyName ?? node.name).getText(), node.initializer.getText());
      }
      if (!ts.isFunctionLike(node) || node === fn) ts.forEachChild(node, collect);
    }
    collect(fn);
    const props = new Map();
    let modes = 0;
    for (const signature of checker.getTypeOfSymbolAtLocation(target, fn).getCallSignatures()) {
      const param = signature.parameters[0];
      if (!param) continue;
      const type = checker.getTypeOfSymbolAtLocation(param, fn);
      for (const choice of type.isUnion() ? type.types : [type]) {
        modes++;
        for (const prop of choice.getProperties()) {
          if (!prop.declarations?.some(d => !d.getSourceFile().isDeclarationFile)) continue;
          const text = checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, fn), fn,
            ts.TypeFormatFlags.NoTruncation).replace(/ \| undefined$/, "");
          if (text === "never" || text === "undefined") continue;
          const row = props.get(prop.name) ?? {
            name: prop.name, types: [], optional: false, modes: 0, fallback: defaults.get(prop.name),
            description: ts.displayPartsToString(prop.getDocumentationComment(checker)),
          };
          if (!row.types.includes(text)) row.types.push(text);
          row.modes++;
          row.optional ||= !!(prop.flags & ts.SymbolFlags.Optional);
          props.set(prop.name, row);
        }
      }
    }
    if (props.size) result[name] = [...props.values()].map(({ modes: used, ...row }) =>
      ({ ...row, optional: row.optional || used < modes }));
  }
  return result;
}

export function apiPlugin() {
  const id = "virtual:flow-api";
  return {
    name: "flowkit-api",
    resolveId(source) { if (source === id) return `\0${id}`; },
    load(source) {
      if (source !== `\0${id}`) return;
      return `export default ${JSON.stringify(componentApi())}`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.includes("/packages/")) return;
      const module = server.moduleGraph.getModuleById(`\0${id}`);
      if (module) server.moduleGraph.invalidateModule(module);
    },
  };
}
