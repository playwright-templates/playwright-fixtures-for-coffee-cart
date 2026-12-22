import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');
const fixturesDir = path.join(root, 'tests', 'fixtures');
const e2eDir = path.join(root, 'tests', 'e2e');
const requiredFixtures = ['coffeeMenu', 'shoppingCart', 'checkout', 'catalog', 'payer'];
const pageConstructors = ['CoffeeMenuPage', 'ShoppingCartPage', 'CheckoutDialog'];
const catalogSpecs = new Set(['coffee-menu.spec.ts', 'shopping-cart.spec.ts', 'promo.spec.ts']);
const payerSpecs = new Set(['checkout.spec.ts']);

const errors = [];

function fail(message) {
  errors.push(message);
}

function read(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function parse(filePath) {
  return ts.createSourceFile(
    filePath,
    read(filePath),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
}

function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

function listTsFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return listTsFiles(fullPath);
    }
    return entry.name.endsWith('.ts') ? [fullPath] : [];
  });
}

function relative(filePath) {
  return path.relative(root, filePath).replaceAll('\\', '/');
}

function hasExportName(sourceFile, name) {
  let found = false;

  walk(sourceFile, (node) => {
    if (ts.isExportAssignment(node) || ts.isExportDeclaration(node)) {
      if (
        ts.isExportDeclaration(node) &&
        node.exportClause &&
        ts.isNamedExports(node.exportClause)
      ) {
        for (const element of node.exportClause.elements) {
          if (element.name.text === name) {
            found = true;
          }
        }
      }
    }

    if (
      (ts.isFunctionDeclaration(node) ||
        ts.isClassDeclaration(node) ||
        ts.isVariableStatement(node)) &&
      node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name) && declaration.name.text === name) {
            found = true;
          }
        }
      } else if (node.name?.text === name) {
        found = true;
      }
    }
  });

  return found;
}

function collectExtendFixtureNames(sourceFile) {
  const names = new Set();

  walk(sourceFile, (node) => {
    if (!ts.isCallExpression(node)) {
      return;
    }

    const callee = node.expression;
    const isExtend =
      (ts.isPropertyAccessExpression(callee) && callee.name.text === 'extend') ||
      (ts.isIdentifier(callee) && callee.text === 'extend');

    if (!isExtend || node.arguments.length === 0) {
      return;
    }

    const [firstArg] = node.arguments;
    if (!ts.isObjectLiteralExpression(firstArg)) {
      return;
    }

    for (const property of firstArg.properties) {
      if (ts.isPropertyAssignment(property) || ts.isMethodDeclaration(property)) {
        const name = property.name;
        if (ts.isIdentifier(name) || ts.isStringLiteral(name)) {
          names.add(name.text);
        }
      } else if (ts.isShorthandPropertyAssignment(property)) {
        names.add(property.name.text);
      }
    }
  });

  return names;
}

function importedNamesFrom(sourceFile, modulePattern) {
  const names = new Set();

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
      continue;
    }

    if (!modulePattern.test(statement.moduleSpecifier.text)) {
      continue;
    }

    const clause = statement.importClause;
    if (!clause) {
      continue;
    }

    if (clause.name) {
      names.add(clause.name.text);
    }

    const bindings = clause.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) {
        names.add(element.name.text);
      }
    }
  }

  return names;
}

function hasModuleImport(sourceFile, modulePattern) {
  return sourceFile.statements.some(
    (statement) =>
      ts.isImportDeclaration(statement) &&
      ts.isStringLiteral(statement.moduleSpecifier) &&
      modulePattern.test(statement.moduleSpecifier.text),
  );
}

function collectNewExpressions(sourceFile) {
  const names = new Set();

  walk(sourceFile, (node) => {
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression)) {
      names.add(node.expression.text);
    }
  });

  return names;
}

function collectBindingNames(sourceFile) {
  const names = new Set();

  walk(sourceFile, (node) => {
    if (!ts.isParameter(node) || !ts.isObjectBindingPattern(node.name)) {
      return;
    }

    for (const element of node.name.elements) {
      if (ts.isIdentifier(element.name)) {
        names.add(element.name.text);
      }
    }
  });

  return names;
}

const fixtureFiles = listTsFiles(fixturesDir);
if (fixtureFiles.length === 0) {
  fail('tests/fixtures/ must contain the custom Playwright fixtures module.');
}

const fixtureNames = new Set();
let fixturesExportTest = false;
let fixturesExportExpect = false;
let fixturesUseExtend = false;

for (const filePath of fixtureFiles) {
  const sourceFile = parse(filePath);
  if (hasExportName(sourceFile, 'test')) {
    fixturesExportTest = true;
  }
  if (hasExportName(sourceFile, 'expect')) {
    fixturesExportExpect = true;
  }

  const names = collectExtendFixtureNames(sourceFile);
  if (names.size > 0 || /.\bextend\s*[<(]/.test(read(filePath))) {
    fixturesUseExtend = true;
  }
  for (const name of names) {
    fixtureNames.add(name);
  }
}

if (!fixturesUseExtend) {
  fail(
    'tests/fixtures must create a custom test with test.extend. The empty starter export is not enough.',
  );
}
if (!fixturesExportTest) {
  fail('tests/fixtures must export the custom test.');
}
if (!fixturesExportExpect) {
  fail('tests/fixtures must re-export expect.');
}

for (const name of requiredFixtures) {
  if (!fixtureNames.has(name)) {
    fail(`tests/fixtures must define the Core fixture "${name}".`);
  }
}

const specFiles = listTsFiles(e2eDir).filter((filePath) => filePath.endsWith('.spec.ts'));
if (specFiles.length === 0) {
  fail('tests/e2e must keep the Coffee Cart specs.');
}

for (const filePath of specFiles) {
  const sourceFile = parse(filePath);
  const fileLabel = relative(filePath);
  const fileName = path.basename(filePath);
  const fixtureImports = importedNamesFrom(sourceFile, /(?:^|\/)fixtures(?:\/index)?$/);
  const playwrightImports = importedNamesFrom(sourceFile, /^@playwright\/test$/);
  const constructed = collectNewExpressions(sourceFile);
  const bindings = collectBindingNames(sourceFile);

  if (!fixtureImports.has('test')) {
    fail(`${fileLabel} must import test from the fixtures module.`);
  }
  if (playwrightImports.has('test') || playwrightImports.has('expect')) {
    fail(`${fileLabel} must import test and expect from fixtures, not from @playwright/test.`);
  }

  for (const constructorName of pageConstructors) {
    if (constructed.has(constructorName)) {
      fail(
        `${fileLabel} still constructs ${constructorName} with new. Request the page fixture instead.`,
      );
    }
  }

  if (catalogSpecs.has(fileName)) {
    if (!bindings.has('catalog')) {
      fail(`${fileLabel} must read prices from the catalog fixture.`);
    }
    if (hasModuleImport(sourceFile, /coffee-catalog/)) {
      fail(`${fileLabel} must use the catalog fixture instead of importing COFFEE_CATALOG.`);
    }
  }

  if (payerSpecs.has(fileName)) {
    if (!bindings.has('payer')) {
      fail(`${fileLabel} must read payment data from the payer fixture.`);
    }
    if (hasModuleImport(sourceFile, /payment-profiles/)) {
      fail(`${fileLabel} must use the payer fixture instead of importing DEFAULT_PAYER.`);
    }
  }
}

if (errors.length > 0) {
  console.error('Fixture contract failed:');
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log('Fixture contract passed.');
