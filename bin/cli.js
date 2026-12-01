#!/usr/bin/env node

var fs = require('fs');
var lib = require('../src/main');
var pkg = require('../package.json');

var HELP = [
    'Usage:',
    '  export-eslint-config <suffix> [--force]\n',
    '  Export an installed eslint-config-<suffix> module to a .eslintrc file.\n',
    'Arguments:',
    '  suffix         Suffix of an eslint-config-* package in node_modules',
    '                 (e.g. "piecioshka" -> eslint-config-piecioshka).\n',
    'Options:',
    '  -f, --force    Overwrite an existing .eslintrc file.',
    '  -h, --help     Show this help and exit.',
    '  -v, --version  Show version and exit.\n',
    'Example:',
    '  npm install eslint-config-piecioshka',
    '  export-eslint-config piecioshka'
].join('\n');

function parseArgs(argv) {
    var options = { force: false, help: false, version: false, suffixes: [], unknown: [] };

    argv.forEach(function (arg) {
        if (arg === '-h' || arg === '--help') {
            options.help = true;
        } else if (arg === '-v' || arg === '--version') {
            options.version = true;
        } else if (arg === '-f' || arg === '--force') {
            options.force = true;
        } else if (arg.charAt(0) === '-') {
            options.unknown.push(arg);
        } else {
            options.suffixes.push(arg);
        }
    });

    return options;
}

function usageError(message) {
    console.error('ERROR: ' + message + '\n');
    console.error(HELP);
    return 2;
}

function main(argv) {
    var options = parseArgs(argv);
    var description;

    if (options.help) {
        console.log(HELP);
        return 0;
    }

    if (options.version) {
        console.log(pkg.version);
        return 0;
    }

    if (options.unknown.length > 0) {
        return usageError('Unknown option: ' + options.unknown.join(', '));
    }

    if (options.suffixes.length === 0) {
        return usageError('Missing <suffix> argument.');
    }

    if (options.suffixes.length > 1) {
        return usageError('Too many arguments: ' + options.suffixes.join(' '));
    }

    try {
        description = lib.check(options.suffixes[0]);
    } catch (e) {
        var name = 'eslint-config-' + options.suffixes[0];
        console.error('ERROR: Package "' + name + '" not found in ./node_modules.');
        console.error('Install it first: npm install ' + name);
        return 1;
    }

    if (fs.existsSync(lib.CONFIG_FILE_NAME) && !options.force) {
        console.error('ERROR: ' + lib.CONFIG_FILE_NAME + ' already exists. Use --force to overwrite it.');
        return 2;
    }

    lib.build(lib.convert(description));
    return 0;
}

process.exitCode = main(process.argv.slice(2));
