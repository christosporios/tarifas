// npm run names: whether src/ uses a name that does not exist. Its types are not checked, so nobody else would notice before a player presses that very button (PR 411: a button that threw an error, and passed every test).
import ts from 'typescript';
import { readdirSync } from 'node:fs';

const NONE = new Set([2304, 2552, 18004, 2580, 2581, 2582, 2583, 2584, 2591, 2592, 2593]); // «Cannot find name», the same with a guess, a short { name } of something that is not there, and the names for which it recommends a package or a library (process, $, test, Promise)
const KNOWN = new Set(['dbg', 'WorkerGlobalScope']); // of the tests in the console, and of a worker, which has a world of its own
const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js')).map((f) => 'src/' + f);
const program = ts.createProgram(files, { ...ts.convertCompilerOptionsFromJson(ts.readConfigFile('tsconfig.json', ts.sys.readFile).config.compilerOptions, '.').options, checkJs: true, incremental: false, plugins: [] });
const bad = program.getSourceFiles().filter((f) => !f.fileName.includes('node_modules')).flatMap((f) => program.getSemanticDiagnostics(f)).filter((d) => NONE.has(d.code) && !KNOWN.has(d.file.text.substr(d.start, d.length)));
for (const { file, start, messageText } of bad) console.error(`${file.fileName}:${file.getLineAndCharacterOfPosition(start).line + 1}: ${ts.flattenDiagnosticMessageText(messageText, ' ')}`);
console.log(`${files.length} files, ${bad.length} names that do not exist`);
process.exitCode = bad.length ? 1 : 0;
